import { useAdminLiveRevision } from '../useAdminLive';
import { useEffect, useState } from 'react';
import { navigate } from '../../hooks/useRoute';
import { ADMIN_BASE } from '../features';
import { AdminLoading, AdminPill, ToggleRow } from '../components';
import { useAdminChrome, useAdminHeader } from '../chrome';
import { useCatalog } from '../../context/CatalogContext';
import { fmtPrice } from '../../data';
import {
  apiAdminDashboard,
  apiAdminOrders,
  apiAdminInquiries,
  apiAdminCustomRequests,
  apiAdminPutContent,
  ORDER_STATUS_LABEL,
} from '../../api/commerceApi';

function formatWhen(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function statusKind(status) {
  if (status === 'PLACED' || status === 'ACCEPTED') return 'warn';
  if (status === 'DELIVERED') return 'ok';
  if (status === 'CANCELLED' || status === 'REFUNDED') return 'quiet';
  return 'plain';
}

export default function Dashboard() {
  const liveRevision = useAdminLiveRevision();
  const { settings, refreshContent } = useCatalog();
  const { showToast } = useAdminChrome();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [queue, setQueue] = useState([]);
  const [error, setError] = useState('');
  const [newBusy, setNewBusy] = useState(false);
  const [newError, setNewError] = useState('');

  useAdminHeader({ count: '' });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiAdminDashboard(),
      apiAdminOrders().catch(() => []),
      apiAdminInquiries().catch(() => []),
      apiAdminCustomRequests().catch(() => []),
    ])
      .then(([dash, orderList, inquiries, customs]) => {
        if (cancelled) return;
        setStats(dash);
        setOrders(orderList || []);
        setQueue([
          ...(inquiries || []).map((it) => ({ ...it, kind: 'inquiry', subject: it.subject, who: it.userName || it.email || '' })),
          ...(customs || []).map((it) => ({ ...it, kind: 'custom', subject: it.title, who: it.userName || it.email || '' })),
        ]);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || '대시보드를 불러오지 못했습니다.');
      });
    return () => { cancelled = true; };
  }, [liveRevision]);

  const newVisible = settings.homeNewVisible === true;

  const toggleNew = async () => {
    if (newBusy) return;
    const next = !newVisible;
    setNewBusy(true);
    setNewError('');
    try {
      await apiAdminPutContent('settings', { ...settings, homeNewVisible: next });
      await refreshContent();
      showToast(next ? '메인 NEW 카테고리를 켰습니다' : '메인 NEW 카테고리를 껐습니다');
    } catch (err) {
      setNewError(err.message || '새상품 표시를 바꾸지 못했습니다.');
    } finally {
      setNewBusy(false);
    }
  };

  if (error) return <p className="admin-status-bar__warn">{error}</p>;
  if (!stats) return <AdminLoading label="대시보드 불러오는 중…" />;

  const shipping = stats.shippingOrders ?? orders.filter((o) => o.status === 'SHIPPING').length;
  const unpaid = stats.unpaidOrders ?? orders.filter((o) => o.paymentStatus === 'PENDING').length;
  const openQueue = (stats.openInquiries || 0) + (stats.openCustomRequests || 0)
    || queue.filter((q) => ['OPEN', 'SUBMITTED', 'REVIEWING'].includes(q.status)).length;

  const cards = [
    {
      label: '처리 대기 주문',
      value: stats.pendingOrders,
      unit: '건',
      sub: `미결제 ${unpaid}건 포함`,
      tag: stats.pendingOrders ? '확인 필요' : '없음',
      kind: stats.pendingOrders ? 'warn' : 'ok',
      go: `${ADMIN_BASE}/orders`,
    },
    {
      label: '배송중',
      value: shipping,
      unit: '건',
      sub: '운송장 등록 완료',
      tag: '진행',
      kind: 'plain',
      go: `${ADMIN_BASE}/orders`,
    },
    {
      label: '재고 주의',
      value: stats.lowStock,
      unit: '개',
      sub: '품절 또는 2개 이하',
      tag: stats.lowStock ? '보충' : '정상',
      kind: stats.lowStock ? 'warn' : 'ok',
      go: `${ADMIN_BASE}/inventory`,
    },
    {
      label: '미처리 문의',
      value: openQueue,
      unit: '건',
      sub: '문의 · 커스텀 합계',
      tag: openQueue ? '답변 필요' : '없음',
      kind: openQueue ? 'warn' : 'ok',
      go: `${ADMIN_BASE}/queue`,
    },
    {
      label: '결제 완료 매출',
      value: String(stats.revenue || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','),
      unit: '원',
      sub: '누적',
      tag: '누적',
      kind: 'quiet',
      go: `${ADMIN_BASE}/orders`,
    },
  ];

  const inbox = [];
  orders.filter((o) => o.status === 'PLACED').slice(0, 4).forEach((o) => {
    inbox.push({
      title: `${o.ref} · ${o.customerName || ''} 주문 접수 대기`,
      meta: `${formatWhen(o.createdAt)} · ${fmtPrice(o.totalAmount)}`,
      warn: true,
      act: '접수 처리',
      go: `${ADMIN_BASE}/orders/${o.id}`,
    });
  });
  queue.filter((q) => q.status === 'OPEN' || q.status === 'SUBMITTED').slice(0, 4).forEach((q) => {
    inbox.push({
      title: q.subject,
      meta: `${q.kind === 'custom' ? '커스텀' : '문의'} · ${q.who} · ${(q.createdAt || '').slice(0, 10)}`,
      warn: false,
      act: '답변',
      go: `${ADMIN_BASE}/queue`,
    });
  });

  return (
    <>
      <section className="admin-panel" style={{ marginBottom: 16 }}>
        <div className="admin-panel__head">
          <span className="admin-panel__title">메인 NEW</span>
          <span className="admin-panel__hint">{newBusy ? '저장 중…' : '상품의 NEW 배지와 함께 동작'}</span>
        </div>
        <div className="admin-panel__body">
          <ToggleRow
            label="새상품 표시"
            hint="켜면 NEW가 체크된 상품이 메인 NEW 카테고리에 나옵니다."
            on={newVisible}
            onClick={toggleNew}
          />
          {newError ? <p className="admin-status-bar__warn" style={{ marginTop: 12 }}>{newError}</p> : null}
        </div>
      </section>

      <div className="admin-today-grid">
        {cards.map((c) => (
          <button key={c.label} type="button" className="admin-today-card" onClick={() => navigate(c.go)}>
            <div className="admin-today-card__top">
              <span>{c.label}</span>
              <AdminPill kind={c.kind}>{c.tag}</AdminPill>
            </div>
            <div className="admin-today-card__value">
              <strong>{c.value}</strong>
              <span>{c.unit}</span>
            </div>
            <div className="admin-today-card__sub">{c.sub}</div>
          </button>
        ))}
      </div>

      <div className="admin-dash-grid">
        <section className="admin-panel">
          <div className="admin-panel__head">
            <span className="admin-panel__title">지금 처리해야 할 일</span>
            <span className="admin-panel__hint">우선순위 순</span>
          </div>
          {inbox.length === 0 ? (
            <div className="admin-empty">처리할 항목이 없습니다.</div>
          ) : inbox.slice(0, 8).map((t, i) => (
            <div key={`${t.title}-${i}`} className="admin-inbox-row">
              <span className={`admin-inbox-dot${t.warn ? ' is-warn' : ''}`} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="admin-inbox-row__title">{t.title}</div>
                <div className="admin-inbox-row__meta">{t.meta}</div>
              </div>
              <button type="button" className="admin-btn admin-btn--sm" onClick={() => navigate(t.go)}>
                {t.act}
              </button>
            </div>
          ))}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="admin-panel">
            <div className="admin-panel__head">
              <span className="admin-panel__title">최근 주문</span>
            </div>
            {(stats.recentOrders || []).length === 0 ? (
              <div className="admin-empty">아직 주문이 없습니다.</div>
            ) : (stats.recentOrders || []).map((o) => (
              <button
                key={o.id}
                type="button"
                className="admin-recent-order"
                onClick={() => navigate(`${ADMIN_BASE}/orders/${o.id}`)}
              >
                <span className="admin-recent-order__ref" title={o.ref}>{o.ref}</span>
                <span className="admin-recent-order__who" title={o.productName}>{o.productName}</span>
                <AdminPill kind={statusKind(o.status)}>{ORDER_STATUS_LABEL[o.status] || o.status}</AdminPill>
              </button>
            ))}
          </section>

          <section className="admin-panel">
            <div className="admin-panel__head">
              <span className="admin-panel__title">빠른 작업</span>
            </div>
            <div className="admin-quick-grid">
              <button type="button" onClick={() => navigate(`${ADMIN_BASE}/inventory`)}>재고 일괄 수정</button>
              <button type="button" onClick={() => navigate(`${ADMIN_BASE}/products`)}>오픈 예약 상품 확인</button>
              <button type="button" onClick={() => navigate(`${ADMIN_BASE}/content`)}>홈 콘텐츠 편집</button>
              <button type="button" onClick={() => navigate(`${ADMIN_BASE}/placements`)}>진열 순서 변경</button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
