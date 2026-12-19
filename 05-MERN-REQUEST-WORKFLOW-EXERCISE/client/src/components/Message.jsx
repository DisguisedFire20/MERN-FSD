export function Message({ children, tone = 'error', onClose }) {
  if (!children) return null;
  return <div className={`message ${tone}`} role={tone === 'error' ? 'alert' : 'status'}><span>{children}</span>{onClose && <button type="button" aria-label="Dismiss message" onClick={onClose}>×</button>}</div>;
}

export function ErrorList({ errors }) {
  if (!errors?.length) return null;
  return <ul className="field-errors" role="alert">{errors.map((error, index) => <li key={`${error}-${index}`}>{error}</li>)}</ul>;
}

export function Loading({ label = 'Loading…' }) {
  return <div className="loading" role="status">{label}</div>;
}
