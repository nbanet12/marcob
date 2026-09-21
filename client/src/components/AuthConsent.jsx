export default function AuthConsent({ id, checked, onChange, label, linkLabel, onViewLink, disabled = false }) {
  return (
    <div className="auth-consent">
      <input
        id={id}
        type="checkbox"
        className="auth-consent__check"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label htmlFor={id} className="auth-consent__label">
        <span className="auth-consent__text">
          <button
            type="button"
            className="auth-consent__link"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onViewLink();
            }}
          >
            {linkLabel}
          </button>
          {label}
        </span>
      </label>
    </div>
  );
}
