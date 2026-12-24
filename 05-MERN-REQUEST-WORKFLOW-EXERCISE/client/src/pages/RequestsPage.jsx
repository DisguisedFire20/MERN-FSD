import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { requestApi } from '../api/requestApi';
import { Loading, Message } from '../components/Message';
import { StatusBadge } from '../components/StatusBadge';
import { apiErrorMessage } from '../utils/apiErrors';

const money = (n) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n || 0);
export function RequestsPage() {
  const { user } = useAuth(); const [items, setItems] = useState([]); const [status, setStatus] = useState('ALL'); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const location = useLocation();
  useEffect(() => { let alive = true; (user?.role === 'ADMIN' ? requestApi.all() : requestApi.mine()).then((r) => alive && setItems(r.data || [])).catch((e) => alive && setError(apiErrorMessage(e))).finally(() => alive && setLoading(false)); return () => { alive = false; }; }, [user]);
  const statuses = user?.role === 'ADMIN' ? ['ALL','PENDING','APPROVED','REJECTED','CANCELLED'] : ['ALL','DRAFT','PENDING','APPROVED','REJECTED','CANCELLED'];
  const visible = useMemo(() => items.filter((item) => (user?.role !== 'ADMIN' || item.status !== 'DRAFT') && (status === 'ALL' || item.status === status)), [items, status, user?.role]);
  return <div className="page-stack"><div className="page-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Requests</h1><p className="muted">Track a request through every step of its review.</p></div>{user?.role === 'USER' && <Link className="button primary" to="/requests/new">＋ New request</Link>}</div>
    {location.state?.successMessage && <Message tone="success">{location.state.successMessage}</Message>}{error && <Message tone="error">{error}</Message>}<div className="filter-bar"><span>Filter status</span>{statuses.map((s) => <button key={s} className={`filter-chip ${status === s ? 'selected' : ''}`} onClick={() => setStatus(s)}>{s === 'ALL' ? 'All statuses' : s}</button>)}</div>
    {loading ? <Loading label="Loading requests…" /> : visible.length === 0 ? <div className="empty panel"><div className="empty-icon">↗</div><h2>No requests yet.</h2><p className="muted">{user?.role === 'ADMIN' ? 'There are no requests to review right now.' : 'Start a draft when you are ready to apply.'}</p>{user?.role === 'USER' && <Link className="button primary" to="/requests/new">Create a request</Link>}</div> : <div className="table-wrap panel"><table><thead><tr>{user?.role === 'ADMIN' && <th>Requester</th>}<th>Loan type</th><th>Amount</th><th>Tenure</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>{visible.map((r) => <tr key={r._id}>{user?.role === 'ADMIN' && <td><strong>{r.user?.name || '—'}</strong><small>{r.user?.email}</small></td>}<td>{r.loanType}</td><td>{money(r.amount)}</td><td>{r.tenureMonths} mo.</td><td><StatusBadge status={r.status} /></td><td>{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'}</td><td><Link className="text-link" to={`/requests/${r._id}`}>Open →</Link></td></tr>)}</tbody></table></div>}
  </div>;
}
