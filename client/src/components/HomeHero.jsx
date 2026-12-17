import { useEffect, useRef, useState } from 'react';
import ResponsiveFrame from './ResponsiveFrame';
import { frameFlags, heroFrameStyle, HERO_AUTOPLAY_MS, visibleFrameSrc } from '../lib/homeFrame';

function realIndex(pos, count) {
  if (count < 2) return 0;
  if (pos <= 0) return count - 1;
  if (pos >= count + 1) return 0;
  return pos - 1;
}

export default function HomeHero({ slides, home, editMode, onEdit, children }) {
  const count = slides.length;
  const loop = count > 1;
  const sectionRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, startY: 0, dx: 0, locked: '' });
  const suppressClick = useRef(false);
  const draggingRef = useRef(false);
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragDx, setDragDx] = useState(0);
  const [inView, setInView] = useState(true);
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  const active = realIndex(pos, count);
  const track = loop ? [slides[count - 1], ...slides, slides[0]] : slides;

  useEffect(() => {
    if (!loop) return undefined;
    setPos((current) => (current >= 1 && current <= count ? current : 1));
    setAnimate(false);
    return undefined;
  }, [count, loop]);

  const activeWeb = slides[active]?.web || '';
  const activeMobile = slides[active]?.mobile || '';
  useEffect(() => {
    const src = visibleFrameSrc(
      activeWeb,
      activeMobile,
      window.matchMedia('(max-width: 900px)').matches,
    );
    if (!src) return undefined;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = src;
    link.setAttribute('fetchpriority', 'high');
    document.head.appendChild(link);
    return () => link.remove();
  }, [activeWeb, activeMobile]);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !loop) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loop]);

  useEffect(() => {
    if (!loop || editMode || dragging || hidden || !inView) return undefined;
    const id = window.setTimeout(() => {
      setAnimate(true);
      setPos((current) => current + 1);
    }, HERO_AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [loop, editMode, dragging, hidden, inView, active]);

  const goTo = (index) => {
    if (index === realIndex(pos, count)) return;
    setAnimate(true);
    setPos(index + 1);
  };

  const endDrag = () => {
    const locked = drag.current.locked;
    const dx = drag.current.dx;
    drag.current = { active: false, startX: 0, startY: 0, dx: 0, locked: '' };
    draggingRef.current = false;
    setDragging(false);
    setDragDx(0);
    if (locked !== 'x') return;
    suppressClick.current = true;
    const width = sectionRef.current?.clientWidth || 1;
    const threshold = Math.min(72, width * 0.16);
    if (dx <= -threshold) {
      setAnimate(true);
      setPos((current) => current + 1);
    } else if (dx >= threshold) {
      setAnimate(true);
      setPos((current) => current - 1);
    }
  };

  const onPointerDown = (e) => {
    if (!loop || editMode) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('a, button, input, textarea, select, label')) return;
    drag.current = { active: true, startX: e.clientX, startY: e.clientY, dx: 0, locked: '' };
  };

  const onPointerMove = (e) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.startX;
    const dy = e.clientY - drag.current.startY;
    if (!drag.current.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current.active = false;
        return;
      }
      drag.current.locked = 'x';
      draggingRef.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    drag.current.dx = dx;
    setDragDx(dx);
  };

  const onTrackEnd = (e) => {
    if (e.propertyName !== 'transform' || e.target !== e.currentTarget || draggingRef.current) return;
    if (pos === count + 1) {
      setAnimate(false);
      setPos(1);
    } else if (pos === 0) {
      setAnimate(false);
      setPos(count);
    }
  };

  const flags = frameFlags(home.heroRatio, home.heroRatioMobile);
  const photo = count > 0;

  return (
    <section
      ref={sectionRef}
      className={`home-hero${loop ? ' is-draggable' : ''}${dragging ? ' is-dragging' : ''}`}
      style={heroFrameStyle(home)}
      data-ratio={flags['data-ratio']}
      data-ratio-mobile={flags['data-ratio-mobile']}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={() => {
        if (!drag.current.active || drag.current.locked === 'x') return;
        drag.current.active = false;
      }}
      onClickCapture={(e) => {
        if (!suppressClick.current) return;
        suppressClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div
        className={`home-hero-visual${photo ? ' home-hero-visual--photo' : ''}${editMode ? ' home-hero-visual--edit' : ''}`}
        style={photo ? undefined : {
          background: 'linear-gradient(180deg, var(--hero-bg-top) 0%, color-mix(in srgb, var(--hero-bg-top) 42%, var(--hero-bg-bottom)) 55%, var(--hero-bg-bottom) 100%)',
        }}
        onClick={editMode ? (e) => { e.preventDefault(); onEdit?.(); } : undefined}
        onKeyDown={editMode ? (e) => e.key === 'Enter' && onEdit?.() : undefined}
        role={editMode ? 'button' : undefined}
        tabIndex={editMode ? 0 : undefined}
      >
        {loop ? (
          <div className="home-hero-swipe" aria-roledescription="캐러셀" aria-label="메인 히어로">
            <div
              className="home-hero-swipe__track"
              style={{
                transform: `translate3d(calc(${-pos * 100}% + ${dragging ? dragDx : 0}px), 0, 0)`,
                transition: animate && !dragging ? 'transform 0.6s cubic-bezier(0.22, 0.61, 0.36, 1)' : 'none',
              }}
              onTransitionEnd={onTrackEnd}
            >
              {track.map((slide, i) => (
                <div className="home-hero-swipe__slide" key={`${slide.web}-${i}`}>
                  <ResponsiveFrame
                    webSrc={slide.web}
                    mobileSrc={slide.mobile}
                    imgClassName="home-hero-img"
                    priority={i === 1}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : photo ? (
          <ResponsiveFrame
            webSrc={slides[0].web}
            mobileSrc={slides[0].mobile}
            imgClassName="home-hero-img"
            priority
          />
        ) : (
          <>
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px)',
              backgroundSize: '3px 3px, 5px 5px', mixBlendMode: 'overlay', opacity: 0.6,
            }} />
            <div style={{
              position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%,-50%)',
              width: 'min(520px, 70vw)', aspectRatio: '1/1',
            }}>
              <svg viewBox="0 0 200 200" style={{ width: '100%', height: '100%', opacity: 0.9 }}>
                <defs>
                  <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3a342b" />
                    <stop offset="100%" stopColor="#1a1612" />
                  </linearGradient>
                </defs>
                <ellipse cx="100" cy="100" rx="72" ry="36" fill="none" stroke="url(#ringg)" strokeWidth="14" />
                <ellipse cx="100" cy="100" rx="72" ry="36" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" transform="translate(0 -2)" />
              </svg>
            </div>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.18) 100%)' }} />
          </>
        )}
        {editMode && (
          <span className="editable-photo-badge" style={{ left: '50%', bottom: 24, transform: 'translateX(-50%)' }}>
            {photo ? 'Tap to change hero' : 'Tap to add hero image'}
          </span>
        )}
      </div>
      {children}
      {loop ? (
        <div className="home-hero-dots" role="tablist" aria-label="히어로 이미지">
          {slides.map((slide, i) => (
            <button
              key={`${slide.web}-dot-${i}`}
              type="button"
              className={i === active ? 'is-active' : ''}
              aria-label={`${i + 1}번째 히어로`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
