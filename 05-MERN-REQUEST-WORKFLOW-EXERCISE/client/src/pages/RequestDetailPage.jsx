import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { requestApi } from '../api/requestApi';
import { useAuth } from '../context/AuthContext';
import { ConfirmInline } from '../components/ConfirmInline';
import { Loading, Message } from '../components/Message';
import { RequestForm } from '../components/RequestForm';
import { StatusBadge } from '../components/StatusBadge';
import { apiErrorMessage } from '../utils/apiErrors';

const money = (n) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n || 0);
const responseMessage = apiErrorMessage;

export function RequestDetailPage() {
  const { id } = useParams(); const { user } = useAuth(); const location = useLocation(); const navigate = useNavigate();
  const [item, setItem] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [notice, setNotice] = useState(location.state?.successMessage || ''); const [editing, setEditing] = useState(false); const [remarks, setRemarks] = useState(''); const [busy, setBusy] = useState(false); const [confirm, setConfirm] = useState('');
  const load = useCallback(async ({ clearError = true } = {}) => { setLoading(true); if (clearError) setError(''); try { const result = await requestApi.one(id); setItem(result.data); } catch (e) { setItem(null); setError(responseMessage(e)); } finally { setLoading(false); } }, [id]);
  useEffect(() => { load(); }, [load]);
  const isOwner = String(item?.user?._id || item?.user) === String(user?._id || user?.id);
  const isAdmin = user?.role === 'ADMIN';
  async function mutate(action, payload, { skipRefresh = false, successMessage } = {}) {
    setBusy(true); setError(''); setNotice(''); setConfirm('');
    try {
      const result = await action(id, payload);
      setNotice(successMessage || result.message);
      if (!skipRefresh) await load();
      return true;
    } catch (e) {
      const message = responseMessage(e);
      setError(message);
      if (e.response?.status === 409) await load({ clearError: false });
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function saveEdit(payload) {
  const editablePayload = {
    loanType: payload.loanType,
    amount: Number(payload.amount),
    tenureMonths: Number(payload.tenureMonths),
    purpose: payload.purpose
  };

  const saved = await mutate(requestApi.update, editablePayload);

  if (saved) {
    setEditing(false);
  }
}
  async function decide(nextStatus) {
    const cleanRemarks = remarks.trim();
    if (nextStatus === 'REJECTED' && !cleanRemarks) { setError('Remarks are required when rejecting a request'); return; }
    await mutate(requestApi.decide, { status: nextStatus, remarks: cleanRemarks });
  }
  const title = item ? `${item.loanType} loan request` : 'Request details';
  if (loading) return <Loading label="Loading request…" />;
  if (!item) return <div className="page-stack narrow"><Link className="back-link" to="/requests">← Back to requests</Link><Message tone="error">{error || 'Request not found'}</Message>{error === 'Request not found' && <Link className="button secondary" to="/requests">Return to requests</Link>}</div>;
  return <div className="page-stack narrow"><Link className="back-link" to="/requests">← All requests</Link><div className="page-heading"><div><p className="eyebrow">REQUEST DETAILS</p><h1>{title}</h1><p className="muted">Reference {String(item._id).slice(-8).toUpperCase()}</p></div><StatusBadge status={item.status} /></div>
    {notice && <Message tone="success" onClose={() => setNotice('')}>{notice}</Message>}{error && <Message tone="error">{error}</Message>}
    {editing ? <><section className="section-heading"><div><p className="eyebrow">EDIT DRAFT</p><h2>Update your request</h2></div></section><RequestForm value={item} submitLabel="Save changes" busy={busy} onSubmit={saveEdit} onCancel={() => setEditing(false)} /></> : <>
      <section className="panel detail-grid"><div className="detail-item"><span>Loan type</span><strong>{item.loanType}</strong></div><div className="detail-item"><span>Requested amount</span><strong>{money(item.amount)}</strong></div><div className="detail-item"><span>Tenure</span><strong>{item.tenureMonths} months</strong></div><div className="detail-item"><span>Created</span><strong>{item.createdAt ? new Date(item.createdAt).toLocaleString() : '—'}</strong></div><div className="detail-item full"><span>Purpose</span><p>{item.purpose}</p></div>{item.submittedAt && <div className="detail-item"><span>Submitted</span><strong>{new Date(item.submittedAt).toLocaleString()}</strong></div>}{item.reviewedAt && <div className="detail-item"><span>Reviewed</span><strong>{new Date(item.reviewedAt).toLocaleString()}</strong></div>}{isAdmin && item.user && <div className="detail-item full"><span>Requester</span><strong>{item.user.name} · {item.user.email}</strong></div>}{item.reviewedBy && <div className="detail-item full"><span>Reviewed by</span><strong>{item.reviewedBy.name} · {item.reviewedBy.email}</strong></div>}{item.remarks && <div className="detail-item full"><span>Review remarks</span><p>{item.remarks}</p></div>}</section>
      {isOwner && item.status === 'DRAFT' && <section className="panel action-panel"><div><p className="eyebrow">YOUR DRAFT</p><h2>Ready for the next step?</h2><p className="muted">You can edit the draft, submit it for review, or discard it.</p></div><div className="action-buttons"><button className="button secondary" onClick={() => setEditing(true)}>Edit draft</button><button className="button primary" onClick={() => setConfirm(confirm === 'submit' ? '' : 'submit')}>Submit</button><button className="button danger-ghost" onClick={() => setConfirm(confirm === 'discard' ? '' : 'discard')}>Discard</button></div>{confirm === 'submit' && <ConfirmInline prompt="Submit this request for review? You will not be able to edit it after submission." busy={busy} onCancel={() => setConfirm('')} onConfirm={() => mutate(requestApi.submit)} />} {confirm === 'discard' && <ConfirmInline prompt="Discard this draft? It will no longer appear in your requests." busy={busy} onCancel={() => setConfirm('')} onConfirm={async () => { if (await mutate(requestApi.discard, undefined, { skipRefresh: true, successMessage: 'Draft discarded.' })) navigate('/requests', { replace: true, state: { successMessage: 'Draft discarded.' } }); }} />}</section>}
      {isOwner && item.status === 'PENDING' && <section className="panel action-panel"><div><p className="eyebrow">UNDER REVIEW</p><h2>Need to withdraw?</h2><p className="muted">You can cancel while the request is still pending.</p></div><button className="button danger-ghost" onClick={() => setConfirm(confirm === 'cancel' ? '' : 'cancel')}>Cancel request</button>{confirm === 'cancel' && <ConfirmInline prompt="Cancel this pending request? This cannot be undone." busy={busy} onCancel={() => setConfirm('')} onConfirm={() => mutate(requestApi.cancel)} />}</section>}
      {isAdmin && item.status === 'PENDING' && <section className="panel action-panel"><div><p className="eyebrow">ADMIN REVIEW</p><h2>Review this request</h2><p className="muted">Remarks are optional for approval and required for rejection.</p></div><label className="full">Remarks<textarea rows="3" maxLength="300" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add a note for the requester (up to 300 characters)" /></label><div className="action-buttons"><button className="button primary" disabled={busy} onClick={() => setConfirm(confirm === 'approve' ? '' : 'approve')}>Approve</button><button className="button danger" disabled={busy} onClick={() => setConfirm(confirm === 'reject' ? '' : 'reject')}>Reject</button></div>{confirm === 'approve' && <ConfirmInline prompt="Approve this pending request?" busy={busy} onCancel={() => setConfirm('')} onConfirm={() => mutate(requestApi.decide, { status: 'APPROVED', remarks: remarks.trim() })} />}{confirm === 'reject' && <ConfirmInline prompt="Reject this pending request? The remarks will be shared with the requester." busy={busy} onCancel={() => setConfirm('')} onConfirm={() => decide('REJECTED')} />}</section>}
      {['APPROVED','REJECTED','CANCELLED'].includes(item.status) && <p className="readonly-note">This request is finalized and can no longer be changed.</p>}
    </>}
  </div>;
}
