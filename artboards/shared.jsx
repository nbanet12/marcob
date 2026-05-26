// Shared Marcob. components — placed on window so other Babel scripts can use them.

const ObjetNav = ({ solid, dark }) => (
  <nav className={`objet-nav ${solid ? 'solid' : ''}`} style={dark ? { color: 'var(--bone)' } : {}}>
    <div className="left">
      <a href="#">Shop</a>
      <a href="#">Collections</a>
      <a href="#">Editorial</a>
    </div>
    <div className="wordmark" style={dark ? { color: 'var(--bone)' } : {}}>Marcob.</div>
    <div className="right">
      <a href="#">Journal</a>
      <a href="#">Account</a>
      <a href="#">Bag (2)</a>
    </div>
    <style>{`
      ${dark ? `.objet-nav a, .objet-nav button { color: var(--bone); }` : ''}
      ${dark ? `.objet-nav a::after { background: var(--bone); }` : ''}
    `}</style>
  </nav>
);

// SVG silhouettes — abstract enough to read as jewelry/accessory studio photography placeholders
const ObjSilhouette = ({ kind, stroke = "rgba(12,11,9,0.32)" }) => {
  const common = { fill: 'none', stroke, strokeWidth: 0.6, strokeLinecap: 'round' };
  if (kind === 'ring') return (
    <svg viewBox="0 0 100 100">
      <ellipse cx="50" cy="50" rx="28" ry="14" {...common} />
      <ellipse cx="50" cy="50" rx="28" ry="14" {...common} strokeWidth="0.3" transform="rotate(8 50 50)" />
      <ellipse cx="50" cy="50" rx="22" ry="11" {...common} strokeWidth="0.3" />
    </svg>
  );
  if (kind === 'chain') return (
    <svg viewBox="0 0 100 100">
      <path d="M20 50 Q35 30 50 50 T80 50" {...common} />
      <path d="M20 50 Q35 30 50 50 T80 50" {...common} strokeWidth="0.3" transform="translate(0 6)" />
      {Array.from({length:7}).map((_,i)=>(
        <ellipse key={i} cx={22+i*8.5} cy={50 + Math.sin(i*0.9)*6} rx="3.2" ry="2" {...common} strokeWidth="0.5"/>
      ))}
    </svg>
  );
  if (kind === 'earring') return (
    <svg viewBox="0 0 100 100">
      <circle cx="42" cy="36" r="2" {...common} strokeWidth="0.4" />
      <path d="M42 38 L42 58" {...common} />
      <ellipse cx="42" cy="66" rx="8" ry="11" {...common} />
      <circle cx="58" cy="36" r="2" {...common} strokeWidth="0.4" />
      <path d="M58 38 L58 58" {...common} />
      <ellipse cx="58" cy="66" rx="8" ry="11" {...common} />
    </svg>
  );
  if (kind === 'pendant') return (
    <svg viewBox="0 0 100 100">
      <path d="M20 30 Q50 28 80 30" {...common} />
      <path d="M20 30 L46 62" {...common} strokeWidth="0.4"/>
      <path d="M80 30 L54 62" {...common} strokeWidth="0.4"/>
      <path d="M46 62 L42 72 L50 80 L58 72 L54 62 Z" {...common} />
    </svg>
  );
  if (kind === 'cuff') return (
    <svg viewBox="0 0 100 100">
      <path d="M30 38 Q50 24 70 38 L70 62 Q50 78 30 62 Z" {...common} />
      <path d="M30 38 Q50 24 70 38" {...common} strokeWidth="0.3" transform="translate(0 3)" />
      <path d="M30 62 Q50 78 70 62" {...common} strokeWidth="0.3" transform="translate(0 -3)" />
    </svg>
  );
  if (kind === 'glasses') return (
    <svg viewBox="0 0 100 100">
      <ellipse cx="32" cy="52" rx="14" ry="10" {...common} />
      <ellipse cx="68" cy="52" rx="14" ry="10" {...common} />
      <path d="M46 52 Q50 49 54 52" {...common} />
      <path d="M18 50 L8 48" {...common} />
      <path d="M82 50 L92 48" {...common} />
    </svg>
  );
  if (kind === 'bag') return (
    <svg viewBox="0 0 100 100">
      <path d="M30 38 L70 38 L74 78 L26 78 Z" {...common} />
      <path d="M38 38 Q38 24 50 24 Q62 24 62 38" {...common} />
      <path d="M30 50 L70 50" {...common} strokeWidth="0.3" />
    </svg>
  );
  return null;
};

// Product photo card with placeholder silhouette
const ProductPhoto = ({ tone = 'bone', kind = 'ring', ref: refLabel, mat, topR, botL, botR, ratio = '4/5', stroke }) => (
  <div className={`product-photo tone-${tone}`} style={{ aspectRatio: ratio }}>
    <div className="grain" />
    <div className="corner-meta">
      <span>{refLabel || '— —'}</span>
      <span>{topR || ''}</span>
    </div>
    <div className="obj-svg"><ObjSilhouette kind={kind} stroke={stroke || (tone === 'ink' ? 'rgba(217,209,191,0.4)' : 'rgba(12,11,9,0.32)')} /></div>
    <div className="bottom-meta">
      <span>{botL || ''}</span>
      <span>{botR || mat || ''}</span>
    </div>
  </div>
);

// Section index header — "01 — Collection"
const SectionIndex = ({ num, label }) => (
  <div className="sec-index">
    <span className="num">{num}</span>
    <span className="bar"></span>
    <span>{label}</span>
  </div>
);

Object.assign(window, { ObjetNav, ObjSilhouette, ProductPhoto, SectionIndex });
