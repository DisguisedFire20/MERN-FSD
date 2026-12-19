import { useState } from 'react';
import { validateRequest } from '../utils/validators';

const initial = { loanType: 'PERSONAL', amount: '', tenureMonths: '', purpose: '' };
const types = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE'];

export function RequestForm({ value = initial, submitLabel = 'Save draft', busy, onSubmit, onCancel }) {
  const [form, setForm] = useState({ ...initial, ...value });
  const [errors, setErrors] = useState([]);
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  async function handleSubmit(event) {
    event.preventDefault();
    const validation = validateRequest(form);
    setErrors(validation);
    if (validation.length) return;
    await onSubmit({ ...form, amount: Number(form.amount), tenureMonths: Number(form.tenureMonths) });
  }
  return <form className="panel form-grid" onSubmit={handleSubmit} noValidate>
    {errors.length > 0 && <div className="form-errors" role="alert"><strong>Please correct these fields:</strong><ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul></div>}
    <label>Loan type<select name="loanType" value={form.loanType} onChange={change}>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
    <label>Amount (₹)<input name="amount" type="number" min="10000" max="10000000" value={form.amount} onChange={change} placeholder="e.g. 250000" /></label>
    <label>Tenure (months)<input name="tenureMonths" type="number" min="6" max="360" value={form.tenureMonths} onChange={change} placeholder="6–360" /></label>
    <label className="full">Purpose<textarea name="purpose" minLength="10" maxLength="200" rows="4" value={form.purpose} onChange={change} placeholder="Tell us what the loan is for (10–200 characters)" /></label>
    <div className="form-actions full">{onCancel && <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>}<button className="button primary" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button></div>
  </form>;
}
