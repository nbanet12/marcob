import { useAdminLiveRevision } from '../useAdminLive';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from '../../hooks/useRoute';
import { AdminLoading, AdminPill, AdminSearch, CompactField } from '../components';
import {
  apiAdminUsers,
  apiAdminCreateUser,
  apiAdminDeleteUser,
  apiAdminUpdateUserRole,
  apiAdminPatchUser,
  apiAdminOrders,
  apiAdminInquiries,
  apiAdminCustomRequests,
  ORDER_STATUS_LABEL,
} from '../../api/commerceApi';
import { ADMIN_BASE } from '../features';
import { useAdminChrome, useAdminHeader } from '../chrome';
import { fmtPrice } from '../../data';

const PAY_LABEL = { PENDING: '결제대기', PAID: '결제완료', FAILED: '결제실패', CANCELED: '결제취소', REFUNDED: '환불' };
const INQ_STATUS = { OPEN: '접수', ANSWERED: '답변완료', CLOSED: '종료' };
const CUSTOM_STATUS = { SUBMITTED: '접수', REVIEWING: '검토중', IN_PROGRESS: '제작중', DONE: '완료', REJECTED: '거절' };

function formatDay(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('ko-KR');
  } catch {
    return iso;
  }
}

function formatWhen(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function statusKind(status) {
  if (status === 'PLACED' || status === 'ACCEPTED' || status === 'OPEN' || status === 'SUBMITTED') return 'warn';
  if (status === 'DELIVERED' || status === 'ANSWERED' || status === 'DONE' || status === 'PAID') return 'ok';
  if (status === 'CANCELLED' || status === 'REFUNDED' || status === 'CLOSED') return 'quiet';
  return 'plain';
}

export default function CustomersAdmin() {
  const { addLog, showToast } = useAdminChrome();
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const listLoaded = useRef(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [active, setActive] = useState(null);
  const [tab, setTab] = useState('overview');
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState({ name: '', email: '', password: '', role: 'USER' });

  const dirty = !!active && (profile.name !== (active.name || '') || profile.phone !== (active.phone || ''));
  const liveRevision = useAdminLiveRevision(dirty || profileSaving);

  const load = useCallback(async () => {
    if (!listLoaded.current) setLoading(true);
    setError('');
    try {
      const [list, orderList, inquiries, customs] = await Promise.all([
        apiAdminUsers(),
        apiAdminOrders().catch(() => []),
        apiAdminInquiries().catch(() => []),
        apiAdminCustomRequests().catch(() => []),
      ]);
      setUsers(list);
      setActive((current) => current ? list.find((u) => u.id === current.id) || null : current);
      setOrders(orderList || []);
      setQueue([
        ...(inquiries || []).map((it) => ({ ...it, source: 'inquiry', subject: it.subject })),
        ...(customs || []).map((it) => ({ ...it, source: 'custom', subject: it.title })),
      ]);
    } catch (err) {
      setError(err.message || '회원 목록을 불러오지 못했습니다.');
    } finally {
      listLoaded.current = true;
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load, liveRevision]);

  useEffect(() => {
    if (!users.length) return;
    const open = new URLSearchParams(window.location.search).get('open');
    if (!open) return;
    const found = users.find((u) => String(u.id) === open || u.email === open);
    if (found) {
      setActive(found);
      setTab('overview');
      setProfile({ name: found.name || '', phone: found.phone || '' });
    }
  }, [users]);

  useEffect(() => {
    if (active) setProfile({ name: active.name || '', phone: active.phone || '' });
  }, [active]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(q));
  }, [users, query]);

  useAdminHeader({ count: `${users.length}명` });

  const relatedOrders = (user) => orders.filter((o) =>
    o.userId === user.id || o.customerEmail === user.email
  );
  const relatedQueue = (user) => queue.filter((q) =>
    q.userId === user.id || q.userEmail === user.email || q.email === user.email
  );
  const spend = (user) => relatedOrders(user)
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((a, o) => a + (o.totalAmount || 0), 0);

  const toggleRole = async (user, e) => {
    e?.stopPropagation?.();
    const next = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    if (!window.confirm(`${user.email} 역할을 ${next}로 바꿀까요?`)) return;
    setBusyId(user.id);
    setError('');
    try {
      const updated = await apiAdminUpdateUserRole(user.id, next);
      setUsers((list) => list.map((u) => (u.id === updated.id ? updated : u)));
      setActive((cur) => (cur && cur.id === updated.id ? { ...cur, ...updated } : cur));
      addLog(`${user.email} 역할을 ${next}로 변경`);
      showToast('역할을 변경했습니다');
    } catch (err) {
      setError(err.message || '역할 변경에 실패했습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const createUser = async () => {
    if (!draft.name.trim() || !draft.email.trim() || draft.password.length < 6) {
      setError('이름, 이메일, 6자 이상 비밀번호를 입력해 주세요.');
      return;
    }
    setBusyId('create');
    setError('');
    try {
      const created = await apiAdminCreateUser({
        name: draft.name.trim(),
        email: draft.email.trim(),
        password: draft.password,
        role: draft.role,
      });
      addLog(`${created.email} 회원 등록`);
      showToast('회원을 등록했습니다');
      setDraft({ name: '', email: '', password: '', role: 'USER' });
      setComposing(false);
      await load();
    } catch (err) {
      setError(err.message || '회원 등록에 실패했습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const removeUser = async () => {
    if (!active) return;
    if (!window.confirm(`${active.email} 계정을 삭제할까요? 로그인·장바구니·위시리스트가 지워지고, 주문·문의 기록은 남습니다.`)) return;
    setBusyId(active.id);
    setError('');
    try {
      await apiAdminDeleteUser(active.id);
      addLog(`${active.email} 회원 삭제`);
      showToast('회원을 삭제했습니다');
      setActive(null);
      await load();
    } catch (err) {
      setError(err.message || '회원 삭제에 실패했습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const saveProfile = async () => {
    if (!active) return;
    setProfileSaving(true);
    setError('');
    try {
      const updated = await apiAdminPatchUser(active.id, {
        name: profile.name,
        phone: profile.phone,
      });
      setUsers((list) => list.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
      setActive((cur) => (cur && cur.id === updated.id ? { ...cur, ...updated } : cur));
      addLog(`${updated.email} 프로필 수정`);
      showToast('회원 정보를 저장했습니다');
    } catch (err) {
      setError(err.message || '회원 정보 저장에 실패했습니다.');
    } finally {
      setProfileSaving(false);
    }
  };

  if (loading) return <AdminLoading label="회원 불러오는 중…" />;

  return (
    <>
      {error ? <p className="admin-status-bar__warn" style={{ marginBottom: 16 }}>{error}</p> : null}
      <div className="admin-panel">
        <div className="admin-toolbar">
          <AdminSearch value={query} onChange={setQuery} placeholder="이름 · 이메일 검색" />
          <span style={{ fontSize: 11.5, color: '#666' }}>{query ? `"${query}" 결과 ${rows.length}명` : `${rows.length}명`}</span>
          <button type="button" className="admin-btn admin-btn--sm" onClick={() => setComposing((open) => !open)}>
            {composing ? '등록 닫기' : '회원 추가'}
          </button>
        </div>
        {composing ? (
          <div className="admin-field-grid" style={{ padding: '0 16px 16px' }}>
            <CompactField label="이름">
              <input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
            </CompactField>
            <CompactField label="이메일">
              <input value={draft.email} onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} />
            </CompactField>
            <CompactField label="비밀번호">
              <input type="password" value={draft.password} onChange={(e) => setDraft((d) => ({ ...d, password: e.target.value }))} />
            </CompactField>
            <CompactField label="역할">
              <select value={draft.role} onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))}>
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </CompactField>
            <div style={{ gridColumn: '1 / -1' }}>
              <button type="button" className="admin-btn admin-btn--primary" disabled={busyId === 'create'} onClick={createUser}>
                {busyId === 'create' ? '등록 중…' : '등록'}
              </button>
            </div>
          </div>
        ) : null}
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table" style={{ minWidth: 720 }}>
            <thead>
              <tr>
                <th>이름</th>
                <th>이메일</th>
                <th>역할</th>
                <th>가입일</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={5} className="admin-empty">회원이 없습니다.</td></tr>
              ) : rows.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => {
                    setActive(c);
                    setTab('overview');
                    setProfile({ name: c.name || '', phone: c.phone || '' });
                  }}
                  style={{ cursor: 'pointer' }}
                  title="클릭하여 상세 보기"
                >
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td style={{ color: '#333' }}>{c.email}</td>
                  <td><AdminPill kind={c.role === 'ADMIN' ? 'ink' : 'quiet'}>{c.role}</AdminPill></td>
                  <td style={{ fontSize: 11.5, color: '#666' }}>{formatDay(c.createdAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm"
                      disabled={busyId === c.id}
                      onClick={(e) => toggleRole(c, e)}
                    >
                      {c.role === 'ADMIN' ? 'USER로' : 'ADMIN으로'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {active ? (
        <div className="admin-overlay" onClick={() => setActive(null)}>
          <aside className="admin-drawer admin-drawer--wide" onClick={(e) => e.stopPropagation()}>
            <div className="admin-drawer__head" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="admin-drawer__title">{active.name}</span>
                  <AdminPill kind={active.role === 'ADMIN' ? 'ink' : 'quiet'}>{active.role}</AdminPill>
                </div>
                <div className="admin-drawer__sub">{active.email}</div>
              </div>
              <button type="button" className="admin-btn admin-btn--sm" disabled={busyId === active.id} onClick={(e) => toggleRole(active, e)}>
                {active.role === 'ADMIN' ? 'USER로' : 'ADMIN으로'}
              </button>
              <button type="button" className="admin-btn admin-btn--sm admin-btn--danger" disabled={busyId === active.id} onClick={removeUser}>
                삭제
              </button>
              <button type="button" className="admin-btn admin-btn--sm" onClick={() => setActive(null)}>✕</button>
              <div className="admin-cust-tabs" style={{ width: '100%' }}>
                {[
                  ['overview', '개요'],
                  ['orders', `주문 ${relatedOrders(active).length}`],
                  ['inquiries', `문의 ${relatedQueue(active).length}`],
                  ['activity', '활동'],
                ].map(([id, label]) => (
                  <button key={id} type="button" className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="admin-drawer__body">
              {tab === 'overview' ? (
                <>
                  <div className="admin-kpi-grid">
                    <div className="admin-kpi">
                      <div className="admin-kpi__label">주문</div>
                      <div className="admin-kpi__value">{relatedOrders(active).length}<span style={{ fontSize: 11, fontWeight: 400, color: '#666' }}> 건</span></div>
                    </div>
                    <div className="admin-kpi">
                      <div className="admin-kpi__label">누적 구매</div>
                      <div className="admin-kpi__value">{fmtPrice(spend(active) || 0)}</div>
                    </div>
                    <div className="admin-kpi">
                      <div className="admin-kpi__label">문의</div>
                      <div className="admin-kpi__value">{relatedQueue(active).length}<span style={{ fontSize: 11, fontWeight: 400, color: '#666' }}> 건</span></div>
                    </div>
                    <div className="admin-kpi">
                      <div className="admin-kpi__label">가입</div>
                      <div className="admin-kpi__value" style={{ fontSize: 14 }}>{formatDay(active.createdAt)}</div>
                    </div>
                  </div>
                  <div className="admin-panel">
                    <div className="admin-panel__head">
                      <span className="admin-panel__title">프로필 · 계정</span>
                    </div>
                    <div className="admin-field-grid" style={{ padding: '8px 16px 4px' }}>
                      <CompactField label="이름">
                        <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
                      </CompactField>
                      <CompactField label="전화">
                        <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
                      </CompactField>
                    </div>
                    {[
                      ['이메일', active.email],
                      ['주소', [active.defaultAddress, active.defaultAddressDetail].filter(Boolean).join(' ') || '—'],
                      ['우편번호', active.defaultZip || '—'],
                      ['역할', active.role],
                    ].map(([k, v]) => (
                      <div key={k} className="admin-kv">
                        <span className="admin-kv__k">{k}</span>
                        <span className="admin-kv__v">{v}</span>
                      </div>
                    ))}
                    <div style={{ padding: '8px 16px 16px' }}>
                      <button type="button" className="admin-btn admin-btn--primary" disabled={profileSaving} onClick={saveProfile}>
                        {profileSaving ? '저장 중…' : '프로필 저장'}
                      </button>
                    </div>
                  </div>
                </>
              ) : null}

              {tab === 'orders' ? (
                relatedOrders(active).length === 0 ? (
                  <div className="admin-empty" style={{ border: '1px dashed rgba(0,0,0,.16)', borderRadius: 8 }}>주문 내역이 없습니다.</div>
                ) : relatedOrders(active).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className="admin-today-card"
                    style={{ marginBottom: 8, width: '100%' }}
                    onClick={() => navigate(`${ADMIN_BASE}/orders/${o.id}`)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600 }}>{o.ref}</span>
                      <AdminPill kind={statusKind(o.status)}>{ORDER_STATUS_LABEL[o.status] || o.status}</AdminPill>
                      <AdminPill kind={o.paymentStatus === 'PAID' ? 'ok' : 'warn'}>{PAY_LABEL[o.paymentStatus] || o.paymentStatus}</AdminPill>
                      <span style={{ marginLeft: 'auto', fontVariantNumeric: 'tabular-nums' }}>{fmtPrice(o.totalAmount)}</span>
                    </div>
                    <div className="admin-today-card__sub">{(o.items || []).map((it) => it.productName).join(', ') || '—'} · {formatWhen(o.createdAt)}</div>
                  </button>
                ))
              ) : null}

              {tab === 'inquiries' ? (
                relatedQueue(active).length === 0 ? (
                  <div className="admin-empty" style={{ border: '1px dashed rgba(0,0,0,.16)', borderRadius: 8 }}>문의 내역이 없습니다.</div>
                ) : relatedQueue(active).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    className="admin-today-card"
                    style={{ marginBottom: 8, width: '100%' }}
                    onClick={() => navigate(`${ADMIN_BASE}/queue`)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ flex: 1, minWidth: 0, fontSize: 12.5, fontWeight: 500 }}>{q.subject}</span>
                      <AdminPill kind={statusKind(q.status)}>
                        {q.source === 'custom' ? (CUSTOM_STATUS[q.status] || q.status) : (INQ_STATUS[q.status] || q.status)}
                      </AdminPill>
                    </div>
                    <div className="admin-today-card__sub">{q.source === 'custom' ? '커스텀' : '문의'} · {formatWhen(q.createdAt)}</div>
                  </button>
                ))
              ) : null}

              {tab === 'activity' ? (
                <div className="admin-activity">
                  {[
                    ...relatedOrders(active).map((o) => ({ when: o.createdAt, what: `주문 ${o.ref} · ${ORDER_STATUS_LABEL[o.status] || o.status}` })),
                    ...relatedQueue(active).map((q) => ({ when: q.createdAt, what: `${q.source === 'custom' ? '커스텀' : '문의'} · ${q.subject}` })),
                    { when: active.createdAt, what: '회원 가입' },
                  ]
                    .sort((a, b) => String(b.when).localeCompare(String(a.when)))
                    .map((a, i) => (
                      <div key={`${a.what}-${i}`} className="admin-activity__row">
                        <div style={{ fontSize: 11, color: '#666' }}>{formatWhen(a.when)}</div>
                        <div style={{ fontSize: 12.5, marginTop: 2 }}>{a.what}</div>
                      </div>
                    ))}
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
