import { useEffect } from 'react';

/**
 * Full-screen overlay to read terms / consent copy. Controlled by parent open state.
 */
export default function TermsViewer({ open, term, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || !term) return null;

  return (
    <div
      className="terms-viewer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-viewer-title"
    >
      <button
        type="button"
        className="terms-viewer__backdrop"
        aria-label="닫기"
        onClick={onClose}
      />
      <div className={`terms-viewer__panel${term.wide ? ' terms-viewer__panel--wide' : ''}`}>
        <header className="terms-viewer__head">
          <div>
            <p className="eyebrow terms-viewer__meta">Terms · {term.updated}</p>
            <h2 id="terms-viewer-title" className={`display terms-viewer__title${term.titleSans ? ' terms-viewer__title--sans' : ''}`}>
              {term.title}
            </h2>
          </div>
          <button type="button" className="terms-viewer__close" onClick={onClose}>
            Close ×
          </button>
        </header>
        <div className="terms-viewer__body">
          {term.sections.map((section) => (
            <section key={section.heading} className="terms-viewer__section">
              <h3 className="terms-viewer__section-title">{section.heading}</h3>
              <p className="terms-viewer__section-body" style={{ whiteSpace: 'pre-wrap' }}>{section.body}</p>
            </section>
          ))}
          {term.tables?.length ? (
            <div className="size-chart">
              {term.tables.map((rows) => (
                <table key={rows[0]?.[0]} className="size-chart__table">
                  <thead>
                    <tr>
                      <th>반지 호수</th>
                      <th>손가락 둘레</th>
                      <th>반지 안지름</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(([size, circumference, diameter]) => (
                      <tr key={size}>
                        <td>{size}</td>
                        <td>{Number(circumference).toFixed(1)}mm</td>
                        <td>{Number(diameter).toFixed(2)}mm</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </div>
          ) : null}
        </div>
        <footer className="terms-viewer__foot">
          <button type="button" className="btn dark" onClick={onClose}>
            확인 <span className="arr">→</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
