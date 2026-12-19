import { useState } from 'react';
import { useNavigate } from 'react-router';
import { requestApi } from '../api/requestApi';
import { RequestForm } from '../components/RequestForm';
import { Message } from '../components/Message';
import { apiErrorMessage } from '../utils/apiErrors';

export function NewRequestPage() {
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const navigate = useNavigate();
  async function save(payload) { setBusy(true); setError(''); try { const result = await requestApi.create(payload); navigate(`/requests/${result.data?._id}`, { state: { successMessage: result.message } }); } catch (e) { setError(apiErrorMessage(e)); } finally { setBusy(false); } }
  return <div className="page-stack narrow"><div className="page-heading"><div><p className="eyebrow">NEW APPLICATION</p><h1>Start a request</h1><p className="muted">This is saved as a draft. You can review it before submitting.</p></div></div>{error && <Message tone="error">{error}</Message>}<RequestForm onSubmit={save} busy={busy} /></div>;
}
