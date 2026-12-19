import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Message } from '../components/Message';
import { validateCredentials } from '../utils/validators';
import { apiErrorMessage } from '../utils/apiErrors';

function AuthCard({ title, children, footer }) { return <section className="auth-wrap"><div className="auth-card"><div className="brand-mark">MW</div><p className="eyebrow">MERIDIAN FINANCE</p><h1>{title}</h1>{children}<div className="auth-footer">{footer}</div></div></section>; }
function errorText(error) { return apiErrorMessage(error); }

export function LoginPage() {
  const { login, sessionMessage, clearSessionMessage } = useAuth();
  const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event) { event.preventDefault(); setError(''); setBusy(true); try { await login(form); navigate(location.state?.from || '/dashboard', { replace: true }); } catch (e) { setError(errorText(e)); } finally { setBusy(false); } }
  return <AuthCard title="Welcome back" footer={<>New here? <Link to="/register">Create an account</Link></>}>
    {sessionMessage && <Message tone="warning" onClose={clearSessionMessage}>{sessionMessage}</Message>}{location.state?.successMessage && <Message tone="success">{location.state.successMessage}</Message>}{error && <Message tone="error">{error}</Message>}
    <form className="form-grid" onSubmit={submit}><label className="full">Email<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label className="full">Password<input type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label><button className="button primary full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form>
  </AuthCard>;
}

export function RegisterPage() {
  const { register } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '' }); const [errors, setErrors] = useState([]); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event) { event.preventDefault(); setMessage(''); const issues = validateCredentials(form, true); setErrors(issues); if (issues.length) return; setBusy(true); try { const result = await register({ ...form, age: Number(form.age) }); const note = result.message || 'Registration successful. Please log in.'; navigate('/login', { replace: true, state: { successMessage: note } }); } catch (error) { setMessage(errorText(error)); } finally { setBusy(false); } }
  return <AuthCard title="Create your account" footer={<>Already registered? <Link to="/login">Sign in</Link></>}>
    {message && <Message tone="error">{message}</Message>}{errors.length > 0 && <div className="form-errors"><ul>{errors.map((item) => <li key={item}>{item}</li>)}</ul></div>}
    <form className="form-grid" onSubmit={submit} noValidate><label className="full">Full name<input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label className="full">Email<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label>Password<input type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small>8+ characters, including uppercase, lowercase and a symbol.</small></label><label>Age<input type="number" min="18" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} /></label><button className="button primary full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button></form>
  </AuthCard>;
}
