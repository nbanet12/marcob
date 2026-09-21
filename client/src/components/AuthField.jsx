export default function AuthField({
  label,
  id,
  type = 'text',
  value,
  onChange,
  autoComplete,
  placeholder,
  error,
  hint,
  required = true,
  readOnly = false,
  inputMode,
  maxLength,
}) {
  return (
    <div className={`auth-field${error ? ' auth-field--error' : ''}${readOnly ? ' auth-field--readonly' : ''}`}>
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
        readOnly={readOnly}
        inputMode={inputMode}
        maxLength={maxLength}
        className="auth-field__input"
      />
      {hint ? <p className="auth-field__hint">{hint}</p> : null}
      {error ? <p className="auth-field__error">{error}</p> : null}
    </div>
  );
}
