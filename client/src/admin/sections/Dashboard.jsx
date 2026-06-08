import { useMemo } from 'react';
import { navigate } from '../../hooks/useRoute';
import { getAdminState } from '../store';
import { ADMIN_FEATURES, ADMIN_BASE } from '../features';
import { AdminStat, FeLink } from '../components';
import { fmtPrice } from '../../data';

export default function Dashboard() {
  const state = getAdminState();

  const stats = useMemo(() => {
    const pendingOrders = state.orders.filter((o) => o.status === 'pending').length;
    const revenue = state.orders
      .filter((o) => !['cancelled'].includes(o.status))
      .reduce((s, o) => s + o.amount, 0);
    const lowStock = Object.values(state.inventory).filter((i) => i.total <= 2).length;
    return {
      products: state.products.length,
      collections: state.collections.length,
      orders: state.orders.length,
      pendingOrders,
      revenue,
      customers: state.customers.length,
      newsletter: state.newsletter.length,
      lowStock,
    };
  }, [state]);

  return (
    <>
      <div className="admin-grid admin-grid--stats" style={{ marginBottom: 28 }}>
        <AdminStat label="상품" value={stats.products} sub={`노출 ${state.products.filter((p) => state.inventory[p.id]?.visible !== false).length}`} />
        <AdminStat label="컬렉션" value={stats.collections} />
        <AdminStat label="주문·예약" value={stats.orders} sub={`대기 ${stats.pendingOrders}`} />
        <AdminStat label="매출(누적)" value={fmtPrice(stats.revenue)} />
        <AdminStat label="회원" value={stats.customers} />
        <AdminStat label="뉴스레터" value={stats.newsletter} />
        <AdminStat label="재고 부족" value={stats.lowStock} sub="2개 이하 SKU" />
      </div>

      <div className="admin-grid admin-grid--2" style={{ marginBottom: 28 }}>
        <div className="admin-card">
          <div className="admin-card__title">최근 주문</div>
          {state.orders.slice(0, 5).map((o) => (
            <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line)', fontSize: 13 }}>
              <span>{o.ref} · {o.productName}</span>
              <span style={{ color: 'var(--pewter)' }}>{o.status}</span>
            </div>
          ))}
          <button type="button" className="admin-btn" style={{ marginTop: 16 }} onClick={() => navigate(`${ADMIN_BASE}/orders`)}>
            전체 주문 →
          </button>
        </div>
        <div className="admin-card">
          <div className="admin-card__title">빠른 작업</div>
          <div className="admin-actions" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <button type="button" className="admin-btn admin-btn--primary" onClick={() => navigate(`${ADMIN_BASE}/products`)}>상품 관리</button>
            <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/home`)}>홈 콘텐츠 편집</button>
            <button type="button" className="admin-btn" onClick={() => navigate(`${ADMIN_BASE}/inventory`)}>재고 확인</button>
            <FeLink route="/" label="스토어프론트 열기" />
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__title">기능 ↔ FE 화면 매핑 (백엔드 검토용)</div>
        <div className="admin-feature-map">
          <div className="admin-feature-row">
            <span>관리 기능</span>
            <span>설명</span>
            <span>FE 화면</span>
            <span>API (제안)</span>
          </div>
          {ADMIN_FEATURES.map((f) => (
            <div key={f.id} className="admin-feature-row">
              <button type="button" className="admin-btn admin-btn--ghost" style={{ padding: 0, justifyContent: 'flex-start' }} onClick={() => navigate(f.path)}>
                {f.label}
              </button>
              <span style={{ color: 'var(--ink-2)' }}>{f.description}</span>
              <span>
                {f.feRoute ? <FeLink route={f.feRoute} /> : '—'}
                {f.feDetail ? <span style={{ display: 'block', marginTop: 4, fontSize: 11, color: 'var(--pewter)' }}>{f.feDetail}</span> : null}
              </span>
              <span className="admin-feature-row__api">{f.api}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
