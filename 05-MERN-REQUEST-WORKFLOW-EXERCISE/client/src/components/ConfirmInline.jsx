export function ConfirmInline({ prompt, onConfirm, onCancel, busy = false }) {
  return <div className="confirm-inline" role="group" aria-label="Confirm action">
    <span>{prompt}</span>
    <div><button type="button" className="button danger" disabled={busy} onClick={onConfirm}>Yes, continue</button>
    <button type="button" className="button secondary" disabled={busy} onClick={onCancel}>No, go back</button></div>
  </div>;
}
