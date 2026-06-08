import { useLayoutEffect, useRef, useState } from 'react';

const WEB_VIEWPORT_WIDTH = 1280;
const MOBILE_VIEWPORT_WIDTH = 390;

export function AdminPreviewToolbar({ device, onDeviceChange }) {
  return (
    <div className="admin-preview-toolbar">
      <span className="admin-preview-toolbar__label">미리보기 화면</span>
      <div className="admin-preview-toolbar__tabs" role="tablist" aria-label="미리보기 화면">
        <button
          type="button"
          role="tab"
          aria-selected={device === 'mobile'}
          className={`admin-preview-toolbar__tab${device === 'mobile' ? ' is-active' : ''}`}
          onClick={() => onDeviceChange('mobile')}
        >
          모바일
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={device === 'web'}
          className={`admin-preview-toolbar__tab${device === 'web' ? ' is-active' : ''}`}
          onClick={() => onDeviceChange('web')}
        >
          웹
        </button>
      </div>
    </div>
  );
}

export function AdminPreviewFrame({ device, children }) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  const [contentHeight, setContentHeight] = useState(0);

  const designWidth = device === 'web' ? WEB_VIEWPORT_WIDTH : MOBILE_VIEWPORT_WIDTH;

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const update = () => {
      const nextScale = device === 'web'
        ? Math.min(1, viewport.clientWidth / WEB_VIEWPORT_WIDTH)
        : Math.min(1, viewport.clientWidth / MOBILE_VIEWPORT_WIDTH);
      setScale(nextScale);
      setContentHeight(content.offsetHeight);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(viewport);
    ro.observe(content);
    return () => ro.disconnect();
  }, [device]);

  const scaledHeight = contentHeight * scale;

  return (
    <div
      className={`admin-preview-frame admin-preview-frame--${device}`}
      ref={viewportRef}
    >
      <div
        className="admin-preview-frame__clip"
        style={{ height: scaledHeight > 0 ? scaledHeight : undefined }}
      >
        <div
          className="admin-preview-frame__scaled"
          style={{
            width: designWidth,
            transform: `scale(${scale})`,
          }}
        >
          <div ref={contentRef} className="admin-preview-frame__content">
            {children}
          </div>
        </div>
      </div>
      {device === 'web' ? (
        <p className="admin-preview-frame__meta">
          웹 {WEB_VIEWPORT_WIDTH}px · {Math.round(scale * 100)}% 스케일
        </p>
      ) : (
        <p className="admin-preview-frame__meta">
          모바일 {MOBILE_VIEWPORT_WIDTH}px · {Math.round(scale * 100)}% 스케일
        </p>
      )}
    </div>
  );
}
