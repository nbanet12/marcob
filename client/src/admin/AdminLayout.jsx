import { useEffect, useMemo, useRef } from 'react';
import { navigate } from '../hooks/useRoute';
import { useAuth } from '../context/Auth';
import { ADMIN_NAV_GROUPS, ADMIN_BASE, featureById, navSectionId } from './features';
import { useAdminChrome, paletteCommands } from './chrome';
import { apiAdminDashboard } from '../api/commerceApi';
import './admin.css';

function RoleBadge({ isAdmin, user }) {
  if (!user) return <span className="admin-pill admin-pill--quiet">로그인 필요</span>;
  if (isAdmin) return <span className="admin-pill admin-pill--ink">ADMIN</span>;
  return <span className="admin-pill admin-pill--quiet">USER</span>;
}

function CommandPalette() {
  const { paletteOpen, paletteQuery, setPaletteQuery, setPaletteOpen } = useAdminChrome();
  const inputRef = useRef(null);
  const q = paletteQuery.trim().toLowerCase();
  const results = useMemo(() => {
    return paletteCommands()
      .filter((c) => !q || `${c.label} ${c.meta} ${c.tag}`.toLowerCase().includes(q))
      .slice(0, 9);
  }, [q]);

  useEffect(() => {
    if (paletteOpen) inputRef.current?.focus();
  }, [paletteOpen]);

  if (!paletteOpen) return null;

  return (
    <div className="admin-overlay" onClick={() => setPaletteOpen(false)}>
      <div className="admin-palette" onClick={(e) => e.stopPropagation()}>
        <div className="admin-palette__search">
          <span aria-hidden="true">⌕</span>
          <input
            ref={inputRef}
            value={paletteQuery}
            onChange={(e) => setPaletteQuery(e.target.value)}
            placeholder="페이지 · 작업 검색"
          />
          <kbd>esc</kbd>
        </div>
        <div className="admin-palette__list">
          {results.length === 0 ? (
            <div className="admin-palette__empty">일치하는 항목이 없습니다.</div>
          ) : results.map((c) => (
            <button
              key={`${c.tag}-${c.label}`}
              type="button"
              className="admin-palette__item"
              onClick={() => {
                setPaletteOpen(false);
                c.run();
              }}
            >
              <span className={`admin-palette__tag${['이동', '작업', '생성'].includes(c.tag) ? ' is-ink' : ''}`}>
                {c.tag}
              </span>
              <span className="admin-palette__label">{c.label}</span>
              <span className="admin-palette__meta">{c.meta}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivityLog() {
  const { logOpen, setLogOpen, log } = useAdminChrome();
  if (!logOpen) return null;
  return (
    <div className="admin-overlay" onClick={() => setLogOpen(false)}>
      <aside className="admin-drawer admin-drawer--log" onClick={(e) => e.stopPropagation()}>
        <div className="admin-drawer__head">
          <div>
            <div className="admin-drawer__title">활동 기록</div>
            <div className="admin-drawer__sub">이 브라우저에 저장된 최근 작업</div>
          </div>
          <button type="button" className="admin-btn admin-btn--sm" onClick={() => setLogOpen(false)}>닫기</button>
        </div>
        <div className="admin-drawer__body">
          {log.length === 0 ? (
            <div className="admin-empty">아직 기록이 없습니다.</div>
          ) : log.map((e, i) => (
            <div key={`${e.when}-${i}`} className="admin-log-row">
              <span className="admin-log-row__when">{e.when}</span>
              <span className="admin-log-row__what">{e.what}</span>
              <span className="admin-log-row__who">{e.who}</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

function Toast() {
  const { toast, dismissToast } = useAdminChrome();
  if (!toast) return null;
  return (
    <div className="admin-toast">
      <span>{toast.msg}</span>
      {toast.undo ? (
        <button type="button" onClick={() => { toast.undo(); dismissToast(); }}>되돌리기</button>
      ) : null}
      <button type="button" className="admin-toast__close" onClick={dismissToast} aria-label="닫기">✕</button>
    </div>
  );
}

export default function AdminLayout({ section, children }) {
  const { user, isAdmin } = useAuth();
  const {
    density,
    toggleDensity,
    openPalette,
    log,
    setLogOpen,
    header,
    badges,
    setBadges,
  } = useAdminChrome();

  const navId = navSectionId(section);
  const feature = featureById(section) || featureById(navId) || featureById('dashboard');
  const path = typeof window !== 'undefined' ? window.location.pathname : '';
  const isProductNew = /\/admin\/products\/new\/?$/.test(path);
  const isProductEdit = /\/admin\/products\/(?!new\/?$)[^/]+/.test(path);
  const isColNew = /\/admin\/collections\/new\/?$/.test(path);
  const isColEdit = /\/admin\/collections\/(?!new\/?$)[^/]+/.test(path);

  useEffect(() => {
    let cancelled = false;
    apiAdminDashboard()
      .then((data) => {
        if (cancelled || !data) return;
        setBadges({
          orders: data.pendingOrders || 0,
          queue: (data.inquiries || 0) + (data.customRequests || 0),
          inventory: data.lowStock || 0,
        });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [setBadges, section]);

  const title = isProductNew ? '새 상품'
    : isProductEdit ? '상품 편집'
    : isColNew ? '새 컬렉션'
    : isColEdit ? '컬렉션 편집'
    : feature.label;
  const sub = isProductEdit || isProductNew
    ? '저장 시 샵에 즉시 반영됩니다'
    : isColEdit || isColNew
      ? '시즌 정보와 포함 상품 배정'
      : feature.description;

  return (
    <div className={`admin-shell admin-shell--mono${density === 'comfortable' ? ' is-comfortable' : ' is-compact'}`}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <div className="admin-sidebar__brand-row">
            <span className="admin-wordmark" onClick={() => navigate(`${ADMIN_BASE}/dashboard`)}>Marcob.</span>
            <span className="admin-sidebar__mark">ADMIN</span>
          </div>
          <button type="button" className="admin-search-trigger" onClick={openPalette}>
            <span>⌕</span>
            <span className="admin-search-trigger__label">검색 & 이동</span>
            <kbd>⌘K</kbd>
          </button>
        </div>

        <nav className="admin-nav">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label} className="admin-nav-group">
              <div className="admin-nav-group__label">{group.label}</div>
              {group.ids.map((id) => {
                const item = featureById(id);
                if (!item) return null;
                const active = navId === id;
                const badge = badges[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className={active ? 'active' : ''}
                    onClick={() => navigate(item.path)}
                  >
                    <span>{item.label}</span>
                    {badge ? <span className="admin-nav__badge">{badge}</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar__foot">
          <div className="admin-sidebar__user">
            <RoleBadge isAdmin={isAdmin} user={user} />
            <span>{user ? user.name : '로그인이 필요합니다'}</span>
          </div>
          <button type="button" className="admin-sidebar__ghost" onClick={() => setLogOpen(true)}>
            활동 기록 <span>({log.length})</span>
          </button>
          <a onClick={() => navigate('/')}>스토어프론트 ↗</a>
          {user
            ? <a onClick={() => navigate('/account')}>내 계정</a>
            : <a onClick={() => navigate('/login')}>로그인</a>}
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__copy">
            <div className="admin-topbar__title-row">
              <h1>{title}</h1>
              {header.count ? <span className="admin-topbar__count">{header.count}</span> : null}
            </div>
            <p className="admin-topbar__meta">{sub}</p>
          </div>
          <div className="admin-topbar__actions">
            <button type="button" className="admin-btn" onClick={toggleDensity} title="행 높이 전환">
              {density === 'compact' ? '보통 간격' : '좁은 간격'}
            </button>
            {feature.feRoute ? (
              <button type="button" className="admin-btn" onClick={() => navigate(feature.feRoute)}>
                FE 미리보기 ↗
              </button>
            ) : null}
            {header.primary ? (
              <button type="button" className="admin-btn admin-btn--primary" onClick={header.primary.onClick}>
                {header.primary.label}
              </button>
            ) : feature.primaryPath && !isProductEdit && !isProductNew && !isColEdit && !isColNew ? (
              <button type="button" className="admin-btn admin-btn--primary" onClick={() => navigate(feature.primaryPath)}>
                {feature.primaryLabel}
              </button>
            ) : null}
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>

      <CommandPalette />
      <ActivityLog />
      <Toast />
    </div>
  );
}
