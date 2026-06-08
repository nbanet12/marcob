import { navigate } from '../hooks/useRoute';
import { useAuth } from '../context/Auth';
import { ADMIN_FEATURES, ADMIN_BASE } from './features';
import './admin.css';

function RoleBadge({ isAdmin, user }) {
  if (!user) return <span className="admin-badge">테스트 모드 · 비로그인</span>;
  if (isAdmin) return <span className="admin-badge admin-badge--admin">ADMIN</span>;
  return <span className="admin-badge">USER</span>;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: '대시보드', path: ADMIN_BASE },
  ...ADMIN_FEATURES.filter((f) => f.id !== 'dashboard').map((f) => ({
    id: f.id,
    label: f.label,
    path: f.path,
  })),
];

export default function AdminLayout({ section, children }) {
  const { user, isAdmin } = useAuth();
  const activeId = section || 'dashboard';
  const feature = ADMIN_FEATURES.find((f) => f.id === activeId) || ADMIN_FEATURES[0];

  return (
    <div className="admin-shell admin-shell--mono">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <div className="wordmark" onClick={() => navigate(ADMIN_BASE)}>Marcob.</div>
          <small>Admin console · 테스트</small>
        </div>
        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={activeId === item.id ? 'active' : ''}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar__foot">
          <RoleBadge isAdmin={isAdmin} user={user} />
          <span style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 8 }}>
            {user ? user.name : '로그인 없이 테스트 가능'}
          </span>
          <a onClick={() => navigate('/')}>스토어프론트 →</a>
          {user ? <a onClick={() => navigate('/account')}>내 계정</a> : <a onClick={() => navigate('/login')}>로그인</a>}
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{feature.label}</h1>
            <p className="admin-topbar__meta">{feature.description}</p>
          </div>
          {feature.feRoute ? (
            <button type="button" className="admin-btn" onClick={() => navigate(feature.feRoute)}>
              FE 미리보기 →
            </button>
          ) : null}
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
