import { optionLabel } from '../lib/productOptions';

export default function ProductOptionSelect({ id, label, options, value, onChange, stock = false }) {
  if (!options?.length) return null;
  return (
    <div style={{ marginBottom: 20 }}>
      <label className="eyebrow" htmlFor={id} style={{ display: 'block', marginBottom: 8 }}>{label}</label>
      <select id={id} value={value || ''} onChange={(e) => onChange(e.target.value)}
        style={{ width: '100%', minHeight: 44, padding: '10px 12px', border: '1px solid var(--line)', background: 'transparent', color: 'var(--ink)', font: 'inherit' }}>
        <option value="" disabled>선택해 주세요</option>
        {options.map((option) => {
          const soldOut = stock && !option.unlimited && option.quantity <= 0;
          return <option key={option.label} value={option.label} disabled={soldOut}>{optionLabel(option)}{soldOut ? ' — 품절' : ''}</option>;
        })}
      </select>
    </div>
  );
}
