import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { requestApi } from '../api/requestApi';
import { Loading, Message } from '../components/Message';
import { StatusBadge } from '../components/StatusBadge';
import { apiErrorMessage } from '../utils/apiErrors';

export function DashboardPage() {
  const { user } = useAuth(); const [requests, setRequests] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { let active = true; (user?.role === 'ADMIN' ? requestApi.all() : requestApi.mine()).then((result) => { if (active) setRequests(result.data || []); }).catch((e) => { if (active) setError(apiErrorMessage(e)); }).finally(() => active && setLoading(false)); return () => { active = false; }; }, [user]);
  const heading = user?.role === 'ADMIN' ? 'Admin Dashboard' : 'Customer Dashboard';
  return <div className="page-stack"><div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>{heading}</h1><p className="muted">Your account and request activity at a glance.</p></div><Link className="button primary" to="/requests">View requests</Link></div>
    <section className="profile-card panel"><div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div><div><p className="eyebrow">SIGNED IN AS</p><h2>{user?.name}</h2><p className="muted">{user?.email}</p></div><div className="profile-meta"><span>Age</span><strong>{user?.age ?? '—'}</strong></div><div className="profile-meta"><span>Role</span><strong>{user?.role}</strong></div></section>
    {error && <Message tone="error">{error}</Message>}{loading ? <Loading label="Loading request activity…" /> : <><div className="stat-grid">{['DRAFT','PENDING','APPROVED','REJECTED','CANCELLED'].map((status) => <div className="stat-card" key={status}><span>{status.toLowerCase()}</span><strong>{requests.filter((r) => r.status === status).length}</strong></div>)}</div><section className="section-heading"><div><p className="eyebrow">RECENT ACTIVITY</p><h2>Latest requests</h2></div><Link to="/requests">See all</Link></section><div className="request-list">{requests.slice(0, 4).map((r) => <Link className="request-row" to={`/requests/${r._id}`} key={r._id}><div><strong>{r.loanType} loan</strong><span>{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(r.amount)} · {r.tenureMonths} months</span></div><StatusBadge status={r.status} /></Link>)}{requests.length === 0 && <p className="empty panel">No requests yet.</p>}</div></>}
  </div>;
}
