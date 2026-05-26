export default function AuthField({
  label,
  id,
  type = 'text',
  value,
  onChange,
  autoComplete,
  placeholder,
  error,
  required = true,
}) {
  return (
    <div className={`auth-field${error ? ' auth-field--error' : ''}`}>
      <label htmlFor={id} className="eyebrow auth-field__label">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        className="auth-field__input"
      />
      {error ? <p className="auth-field__error">{error}</p> : null}
    </div>
  );
}
