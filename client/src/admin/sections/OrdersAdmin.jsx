import { useAdminLiveRevision } from '../useAdminLive';
import { selectionSummary } from '../../lib/productOptions';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from '../../hooks/useRoute';
import {
  apiAdminOrders,
  apiAdminOrder,
  apiAdminPatchOrder,
  apiAdminNotifyOrder,
  apiAdminDeleteOrder,
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
} from '../../api/commerceApi';
import { ADMIN_BASE } from '../features';
import { AdminChip, AdminLoading, AdminPill, AdminSearch, CompactField, PriceCell } from '../components';
import { useAdminChrome, useAdminHeader } from '../chrome';
import { fmtPrice } from '../../data';
import { CARRIERS } from '../../lib/carriers';

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'CANCELED', 'REFUNDED'];
const PAYMENT_LABEL = { PENDING: '결제대기', PAID: '결제완료', FAILED: '결제실패', CANCELED: '결제취소', REFUNDED: '환불' };

function payKind(pay) {
  if (pay === 'PAID') return 'ok';
  if (pay === 'PENDING' || pay === 'FAILED') return 'warn';
  return 'quiet';
}

function statusKind(status) {
  if (status === 'PLACED' || status === 'ACCEPTED') return 'warn';
  if (status === 'DELIVERED') return 'ok';
  if (status === 'CANCELLED' || status === 'REFUNDED') return 'quiet';
  return 'plain';
}

function itemLabel(o) {
  const items = o.items || [];
  if (items.length) {
    const first = items[0].productName || items[0].productRef || '';
    return items.length > 1 ? `${first} 외 ${items.length - 1}` : first;
  }
  return o.productName || '—';
}

function inView(o, view) {
  if (view === 'all') return true;
  if (view === 'todo') return o.status === 'PLACED' || o.status === 'ACCEPTED' || o.paymentStatus === 'PENDING';
  if (view === 'prod') return o.status === 'IN_PRODUCTION';
  if (view === 'ship') return o.status === 'SHIPPING';
  if (view === 'done') return o.status === 'DELIVERED';
  if (view === 'void') return o.status === 'CANCELLED' || o.status === 'REFUNDED';
  return true;
}

export default function OrdersAdmin({ viewId }) {
  const { addLog, showToast } = useAdminChrome();
  const [orders, setOrders] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [view, setView] = useState('all');
  const [query, setQuery] = useState('');

  const [order, setOrder] = useState(null);
  const [form, setForm] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const listLoaded = useRef(false);
  const detailId = useRef(null);

  const dirty = !!form && !!order && Object.entries(form).some(([key, value]) => value !== (order[key] || ''));
  const liveRevision = useAdminLiveRevision(dirty || saving);

  const loadList = useCallback(async () => {
    if (!listLoaded.current) setListLoading(true);
    setListError('');
    try {
      setOrders(await apiAdminOrders());
    } catch (err) {
      setListError(err.message || '주문을 불러오지 못했습니다.');
    } finally {
      listLoaded.current = true;
      setListLoading(false);
    }
  }, []);

  const loadDetail = useCallback(async (id) => {
    if (detailId.current !== id) setDetailLoading(true);
    try {
      const data = await apiAdminOrder(id);
      detailId.current = id;
      setOrder(data);
      setForm({
        status: data.status,
        trackingNumber: data.trackingNumber || '',
        carrier: data.carrier || '',
        paymentStatus: data.paymentStatus,
        note: data.note || '',
      });
      setSaveError('');
    } catch (err) {
      showToast(err.message || '주문을 찾을 수 없습니다.');
      navigate(`${ADMIN_BASE}/orders`);
    } finally {
      setDetailLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadList(); }, [loadList, liveRevision]);
  useEffect(() => {
    if (viewId) loadDetail(viewId);
    else {
      detailId.current = null;
      setOrder(null);
      setForm(null);
    }
  }, [viewId, loadDetail, liveRevision]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (!inView(o, view)) return false;
      if (!q) return true;
      return [o.ref, o.customerName, itemLabel(o)].some((v) => String(v || '').toLowerCase().includes(q));
    });
  }, [orders, view, query]);

  const counts = useMemo(() => ({
    todo: orders.filter((o) => inView(o, 'todo')).length,
    prod: orders.filter((o) => inView(o, 'prod')).length,
    ship: orders.filter((o) => inView(o, 'ship')).length,
    done: orders.filter((o) => inView(o, 'done')).length,
    void: orders.filter((o) => inView(o, 'void')).length,
    all: orders.length,
  }), [orders]);

  useAdminHeader({ count: `${rows.length} / ${orders.length}건` });

  const save = async (e) => {
    e.preventDefault();
    setSaveError('');
    const needsInvoice = form.status === 'SHIPPING' || form.status === 'DELIVERED';
    if (needsInvoice && (!form.trackingNumber.trim() || !form.carrier.trim())) {
      setSaveError('배송중·배송완료로 저장하려면 운송장 번호와 택배사를 입력하세요.');
      return;
    }
    setSaving(true);
    try {
      const updated = await apiAdminPatchOrder(viewId, {
        status: form.status,
        trackingNumber: form.trackingNumber || null,
        carrier: form.carrier || null,
        note: form.note || null,
        paymentStatus: form.paymentStatus,
      });
      setOrder(updated);
      setForm({
        status: updated.status,
        trackingNumber: updated.trackingNumber || '',
        carrier: updated.carrier || '',
        paymentStatus: updated.paymentStatus,
        note: updated.note || '',
      });
      addLog(`${updated.ref} 상태를 ${ORDER_STATUS_LABEL[updated.status] || updated.status}(으)로 변경`);
      showToast('주문을 저장했습니다');
      loadList();
    } catch (err) {
      setSaveError(err.message || '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (listLoading) return <AdminLoading label="주문 불러오는 중…" />;
  if (listError && orders.length === 0) {
    return (
      <div className="admin-alert admin-alert--error">
        {listError}
        <div style={{ marginTop: 12 }}>
          <button type="button" className="admin-btn" onClick={loadList}>다시 시도</button>
        </div>
      </div>
    );
  }

  return (
    <>
      {listError ? <div className="admin-alert admin-alert--error" style={{ marginBottom: 12 }}>{listError}</div> : null}
      <div className="admin-filter-row">
        {[
          ['todo', '처리 필요'],
          ['prod', '제작'],
          ['ship', '배송중'],
          ['done', '배송완료'],
          ['void', '취소·환불'],
          ['all', '전체'],
        ].map(([k, label]) => (
          <AdminChip key={k} active={view === k} count={counts[k]} onClick={() => setView(k)}>{label}</AdminChip>
        ))}
      </div>

      <div className="admin-panel">
        <div className="admin-toolbar">
          <AdminSearch value={query} onChange={setQuery} placeholder="REF · 고객명 · 상품명 검색" />
          <span style={{ fontSize: 11.5, color: '#666' }}>{query ? `"${query}" 결과 ${rows.length}건` : `${rows.length}건`}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table" style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th>REF</th>
                <th>고객</th>
                <th>상품</th>
                <th style={{ textAlign: 'right' }}>금액</th>
                <th>상태</th>
                <th>결제</th>
                <th>일시</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontSize: 11.5, fontWeight: 600, color: '#333', whiteSpace: 'nowrap' }}>{o.ref}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {o.customerName}
                    {o.guest || !o.userId ? (
                      <span style={{ marginLeft: 6, fontSize: 11, color: '#888' }}>비회원</span>
                    ) : null}
                  </td>
                  <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#333' }}>
                    {itemLabel(o)}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}><PriceCell n={o.totalAmount} /></td>
                  <td><AdminPill kind={statusKind(o.status)}>{ORDER_STATUS_LABEL[o.status] || o.status}</AdminPill></td>
                  <td><AdminPill kind={payKind(o.paymentStatus)}>{PAYMENT_LABEL[o.paymentStatus] || o.paymentStatus}</AdminPill></td>
                  <td style={{ fontSize: 11.5, color: '#666' }}>{(o.createdAt || '').slice(0, 10)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className="admin-btn admin-btn--sm" onClick={() => navigate(`${ADMIN_BASE}/orders/${o.id}`)}>상세</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 ? <div className="admin-empty">조건에 맞는 주문이 없습니다.</div> : null}
        <div className="admin-toolbar" style={{ borderBottom: 'none', borderTop: '1px solid rgba(0,0,0,.08)' }}>
          <span style={{ fontSize: 11.5, color: '#666' }}>{rows.length}건 표시</span>
        </div>
      </div>

      {viewId ? (
        <div className="admin-overlay" onClick={() => navigate(`${ADMIN_BASE}/orders`)}>
          <aside className="admin-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="admin-drawer__head">
              <div>
                <div className="admin-drawer__title">{order?.ref || '주문 상세'}</div>
                <div className="admin-drawer__sub">
                  {order?.customerName}
                  {order?.guest || (order && !order.userId) ? ' · 비회원' : ''}
                </div>
              </div>
              <button type="button" className="admin-btn admin-btn--sm" onClick={() => navigate(`${ADMIN_BASE}/orders`)}>닫기</button>
            </div>
            <div className="admin-drawer__body">
              {detailLoading || !order || !form ? (
                <AdminLoading label="주문 불러오는 중…" />
              ) : (
                <form id="admin-order-form" onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {saveError ? <div className="admin-alert admin-alert--error">{saveError}</div> : null}

                  <div className="admin-panel">
                    <div className="admin-panel__head">
                      <span className="admin-panel__title">주문 상품</span>
                      <span className="admin-panel__hint">{fmtPrice(order.totalAmount || 0)}</span>
                    </div>
                    {(order.items || []).map((it) => (
                      <div key={it.id} className="admin-kv">
                        <span className="admin-kv__v" style={{ flex: 1 }}>
                          {it.productName}
                          <span style={{ display: 'block', fontSize: 11, color: '#666' }}>
                            {it.productRef} · {selectionSummary(it)} × {it.quantity}
                            {it.engraving ? ` · 각인 “${it.engraving}”` : ''}
                          </span>
                        </span>
                        <span className="admin-kv__v" style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtPrice(it.lineTotal || 0)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="admin-panel">
                    <div className="admin-panel__head">
                      <span className="admin-panel__title">고객 · 배송</span>
                      {order.userId || order.customerEmail ? (
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm"
                          onClick={() => navigate(`${ADMIN_BASE}/customers?open=${encodeURIComponent(order.userId || order.customerEmail)}`)}
                        >
                          회원 상세
                        </button>
                      ) : null}
                    </div>
                    {[
                      ['이름', order.customerName],
                      ['이메일', order.customerEmail],
                      ['전화', order.customerPhone],
                      ['수령인', order.shippingName],
                      ['배송 전화', order.shippingPhone],
                      ['주소', order.shippingAddress],
                      ['메모', order.shippingMemo],
                    ].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="admin-kv">
                        <span className="admin-kv__k">{k}</span>
                        <span className="admin-kv__v">{v}</span>
                      </div>
                    ))}
                  </div>

                  <div className="admin-panel">
                    <div className="admin-panel__head">
                      <span className="admin-panel__title">처리</span>
                    </div>
                    <div className="admin-field-grid">
                      <CompactField label="주문 상태">
                        <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABEL[s] || s}</option>)}
                        </select>
                      </CompactField>
                      <CompactField label="결제 상태">
                        <select value={form.paymentStatus} onChange={(e) => setForm((f) => ({ ...f, paymentStatus: e.target.value }))}>
                          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{PAYMENT_LABEL[s] || s}</option>)}
                        </select>
                      </CompactField>
                      <CompactField label={form.status === 'SHIPPING' || form.status === 'DELIVERED' ? '택배사 (필수)' : '택배사'}>
                        <select
                          value={form.carrier}
                          required={form.status === 'SHIPPING' || form.status === 'DELIVERED'}
                          onChange={(e) => setForm((f) => ({ ...f, carrier: e.target.value }))}
                        >
                          <option value="">선택</option>
                          {CARRIERS.map((c) => (
                            <option key={c.code} value={c.label}>{c.label}</option>
                          ))}
                          {form.carrier && !CARRIERS.some((c) => c.label === form.carrier)
                            ? <option value={form.carrier}>{form.carrier}</option>
                            : null}
                        </select>
                      </CompactField>
                      <CompactField label={form.status === 'SHIPPING' || form.status === 'DELIVERED' ? '운송장 번호 (필수)' : '운송장 번호'}>
                        <input
                          value={form.trackingNumber}
                          required={form.status === 'SHIPPING' || form.status === 'DELIVERED'}
                          onChange={(e) => setForm((f) => ({ ...f, trackingNumber: e.target.value }))}
                        />
                      </CompactField>
                      <p className="admin-compact-field__hint" style={{ gridColumn: '1 / -1', margin: 0 }}>
                        배송중·배송완료에는 운송장 번호와 택배사가 필요합니다. 번호를 저장하면 상태가 배송중으로 바뀌고, 고객 주문 상세에 조회 링크가 생깁니다. 송장 자동 발행은 택배사 연동 뒤에 이 칸으로 들어옵니다.
                      </p>
                      {order.trackingUrl ? (
                        <p style={{ gridColumn: '1 / -1', margin: 0 }}>
                          <a className="auth-link" href={order.trackingUrl} target="_blank" rel="noreferrer">운송장 조회 →</a>
                        </p>
                      ) : null}
                      <CompactField label="관리자 메모" span>
                        <textarea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} />
                      </CompactField>
                    </div>
                  </div>
                </form>
              )}
            </div>
            {!detailLoading && order && form ? (
              <div className="admin-drawer__foot">
                <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/orders`)}>닫기</button>
                {(order.status === 'SHIPPING' || order.status === 'DELIVERED') ? (
                  <button
                    type="button"
                    className="admin-btn"
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      setSaveError('');
                      try {
                        const updated = await apiAdminNotifyOrder(viewId);
                        setOrder(updated);
                        addLog(`${updated.ref} 배송 알림 재발송`);
                        showToast('배송 알림을 다시 보냈습니다 (현재는 서버 로그)');
                      } catch (err) {
                        setSaveError(err.message || '알림 재발송에 실패했습니다.');
                      } finally {
                        setSaving(false);
                      }
                    }}
                  >
                    배송 알림 재발송
                  </button>
                ) : null}
                <button
                  type="button"
                  className="admin-btn admin-btn--danger"
                  disabled={saving}
                  onClick={async () => {
                    const paid = order.paymentStatus === 'PAID';
                    const ok = window.confirm(paid
                      ? '결제된 주문입니다. 환불하고 재고를 되돌린 뒤 삭제할까요?'
                      : '이 주문을 삭제할까요? 잡혀 있던 재고는 되돌립니다.');
                    if (!ok) return;
                    setSaving(true);
                    setSaveError('');
                    try {
                      await apiAdminDeleteOrder(viewId);
                      addLog(`${order.ref} 주문 삭제`);
                      showToast('주문을 삭제했습니다');
                      navigate(`${ADMIN_BASE}/orders`);
                      loadList();
                    } catch (err) {
                      setSaveError(err.message || '주문 삭제에 실패했습니다.');
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  삭제
                </button>
                <button type="submit" form="admin-order-form" className="admin-btn admin-btn--primary" disabled={saving}>
                  {saving ? '저장 중…' : '저장'}
                </button>
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </>
  );
}
