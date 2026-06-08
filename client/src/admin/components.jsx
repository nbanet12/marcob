import { navigate } from '../hooks/useRoute';
import { fmtPrice } from '../data';

export function FeLink({ route, label }) {
  if (!route) return null;
  const text = label || `FE ${route}`;
  return (
    <button type="button" className="admin-fe-link" onClick={() => navigate(route)}>
      {text} →
    </button>
  );
}

export function AdminField({ label, children, hint }) {
  return (
    <div className="admin-field">
      {label ? <label className="admin-field__label">{label}</label> : null}
      {children}
      {hint ? <p className="admin-field__hint">{hint}</p> : null}
    </div>
  );
}

export function AdminBadge({ status, children }) {
  const cls = status ? `admin-badge admin-badge--${status}` : 'admin-badge';
  return <span className={cls}>{children}</span>;
}

export function AdminStat({ label, value, sub }) {
  return (
    <div className="admin-stat">
      <div className="admin-stat__label">{label}</div>
      <div className="admin-stat__value">{value}</div>
      {sub ? <div style={{ marginTop: 6, fontSize: 12, color: 'var(--pewter)' }}>{sub}</div> : null}
    </div>
  );
}

export function StatusBadge({ status }) {
  const labels = {
    pending: '대기',
    confirmed: '확인',
    processing: '처리중',
    shipped: '발송',
    delivered: '완료',
    cancelled: '취소',
  };
  return <AdminBadge status={status}>{labels[status] || status}</AdminBadge>;
}

export function PriceCell({ n }) {
  return <span className="admin-price-cell">{fmtPrice(n)}</span>;
}

export function AdminLoading({ label = '불러오는 중…', overlay = false }) {
  return (
    <div
      className={`admin-loading${overlay ? ' admin-loading--overlay' : ''}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="admin-loading__spinner" aria-hidden="true" />
      <span className="admin-loading__text">{label}</span>
    </div>
  );
}

export function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
