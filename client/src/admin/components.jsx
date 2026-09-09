import { navigate } from '../hooks/useRoute';
import { fmtPrice } from '../data';

export function FeLink({ route, label, className }) {
  if (!route) return null;
  const text = label || 'FE 미리보기 ↗';
  return (
    <button type="button" className={className || 'admin-fe-link'} onClick={() => navigate(route)}>
      {text}
    </button>
  );
}

export function AdminPill({ kind = 'quiet', children, as: Tag = 'span', className = '', ...props }) {
  return (
    <Tag className={`admin-pill admin-pill--${kind}${className ? ` ${className}` : ''}`} {...props}>
      {children}
    </Tag>
  );
}

export function AdminChip({ active, count, onClick, children }) {
  return (
    <button type="button" className={`admin-chip-filter${active ? ' is-active' : ''}`} onClick={onClick}>
      <span>{children}</span>
      {count != null ? <span className="admin-chip-filter__count">{count}</span> : null}
    </button>
  );
}

export function AdminSwitch({ on, onClick, title }) {
  return (
    <button
      type="button"
      className={`admin-switch${on ? ' is-on' : ''}`}
      onClick={onClick}
      title={title}
      role="switch"
      aria-checked={!!on}
    >
      <span className="admin-switch__knob" />
    </button>
  );
}

export function AdminSearch({ value, onChange, placeholder }) {
  return (
    <div className="admin-search">
      <span className="admin-search__icon" aria-hidden="true">⌕</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function AdminPanel({ title, hint, actions, children, className = '' }) {
  return (
    <section className={`admin-panel${className ? ` ${className}` : ''}`}>
      {title || hint || actions ? (
        <div className="admin-panel__head">
          {title ? <span className="admin-panel__title">{title}</span> : null}
          {hint ? <span className="admin-panel__hint">{hint}</span> : null}
          {actions ? <span className="admin-panel__actions">{actions}</span> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function AdminToolbar({ children }) {
  return <div className="admin-toolbar">{children}</div>;
}

export function CompactField({ label, note, hint, span, children }) {
  return (
    <label className={`admin-compact-field${span ? ' is-span' : ''}`}>
      <span className="admin-compact-field__lab">
        <span>{label}</span>
        {note ? <span className="admin-compact-field__note">{note}</span> : null}
      </span>
      {children}
      {hint ? <span className="admin-compact-field__hint">{hint}</span> : null}
    </label>
  );
}

export function ToggleRow({ on, onClick, label, hint }) {
  return (
    <div
      className="admin-toggle-row"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(e); } }}
    >
      <AdminSwitch on={on} onClick={(e) => { e.stopPropagation(); onClick?.(e); }} />
      <span>
        <span className="admin-toggle-row__label">{label}</span>
        {hint ? <span className="admin-toggle-row__hint">{hint}</span> : null}
      </span>
    </div>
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
