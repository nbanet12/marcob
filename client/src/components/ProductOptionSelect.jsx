import { optionLabel } from '../lib/productOptions';

export default function ProductOptionSelect({ id, label, options, value, onChange, stock = false }) {
  if (!options?.length) return null;
  return (
    <div className="pdp-option">
      <label className="eyebrow" htmlFor={id}>{label}</label>
      <select id={id} className="pdp-option__select" value={value || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="" disabled>선택해 주세요</option>
        {options.map((option) => {
          const soldOut = stock && !option.unlimited && option.quantity <= 0;
          return <option key={option.label} value={option.label} disabled={soldOut}>{optionLabel(option)}{soldOut ? ' — 품절' : ''}</option>;
        })}
      </select>
    </div>
  );
}
