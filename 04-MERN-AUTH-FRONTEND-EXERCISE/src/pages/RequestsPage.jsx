import { useEffect, useState } from "react";
import { Link } from "react-router";

import {
  cancelRequest,
  createRequest,
  getRequests,
  updateRequest,
  updateRequestStatus,
} from "../api/requestApi";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  loanType: "HOME",
  amount: "10000",
  tenureMonths: "6",
  purpose: "",
};

const loanTypes = [
  ["HOME", "Home"],
  ["PERSONAL", "Personal"],
  ["EDUCATION", "Education"],
  ["VEHICLE", "Vehicle"],
];

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  "The request could not be completed. Please try again.";

const getRequestId = (request) => request._id || request.id;

const RequestsPage = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role?.toUpperCase() === "ADMIN";

  const [requests, setRequests] = useState([]);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyRequestId, setBusyRequestId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    getRequests(isAdmin)
      .then((response) => {
        if (active) {
          setRequests(response.data?.requests || []);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAdmin, refreshVersion]);

  const refreshRequests = () => {
    setLoading(true);
    setRefreshVersion((version) => version + 1);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const requestData = {
      ...formData,
      amount: Number(formData.amount),
      tenureMonths: Number(formData.tenureMonths),
    };

    try {
      if (editingId) {
        await updateRequest(editingId, requestData);
        setMessage("Loan request updated.");
      } else {
        await createRequest(requestData);
        setMessage("Loan request submitted.");
      }

      resetForm();
      refreshRequests();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (request) => {
    setEditingId(getRequestId(request));
    setFormData({
      loanType: request.loanType,
      amount: String(request.amount),
      tenureMonths: String(request.tenureMonths),
      purpose: request.purpose,
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = async (requestId) => {
    setBusyRequestId(requestId);
    setError("");
    setMessage("");

    try {
      await cancelRequest(requestId);
      setMessage("Loan request cancelled.");
      refreshRequests();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyRequestId("");
    }
  };

  const handleReview = async (requestId, status) => {
    const requestRemarks = remarks[requestId] || "";
    if (status === "REJECTED" && !requestRemarks.trim()) {
      setError("Add remarks before rejecting this request.");
      return;
    }

    setBusyRequestId(requestId);
    setError("");
    setMessage("");

    try {
      await updateRequestStatus(requestId, {
        status,
        remarks: requestRemarks,
      });
      setMessage(`Loan request ${status.toLowerCase()}.`);
      refreshRequests();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyRequestId("");
    }
  };

  return (
    <main className="workflow-container">
      <header className="workflow-header">
        <div>
          <h1>{isAdmin ? "Loan Request Review" : "My Loan Requests"}</h1>
          <p>
            {isAdmin
              ? "Review submitted applications and record a decision."
              : "Submit a loan application and track its progress."}
          </p>
        </div>
        <nav className="workflow-nav" aria-label="Account navigation">
          <Link to="/dashboard">Dashboard</Link>
          <button type="button" onClick={logout}>Logout</button>
        </nav>
      </header>

      {!isAdmin && (
        <section className="workflow-panel" aria-labelledby="request-form-title">
          <h2 id="request-form-title">
            {editingId ? "Edit pending request" : "New loan request"}
          </h2>
          <form className="request-form" onSubmit={handleSubmit}>
            <label>
              Loan type
              <select
                name="loanType"
                value={formData.loanType}
                onChange={handleChange}
                required
              >
                {loanTypes.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label>
              Amount
              <input
                type="number"
                name="amount"
                min="10000"
                max="10000000"
                step="1"
                value={formData.amount}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Tenure (months)
              <input
                type="number"
                name="tenureMonths"
                min="6"
                max="360"
                step="1"
                value={formData.tenureMonths}
                onChange={handleChange}
                required
              />
            </label>

            <label className="request-purpose">
              Purpose
              <textarea
                name="purpose"
                minLength="10"
                maxLength="200"
                rows="3"
                value={formData.purpose}
                onChange={handleChange}
                required
              />
            </label>

            <div className="request-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save changes"
                    : "Submit request"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Stop editing
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {message && <p className="workflow-message success-message">{message}</p>}
      {error && <p className="workflow-message error-message" role="alert">{error}</p>}

      <section className="request-list" aria-labelledby="request-list-title">
        <div className="request-list-heading">
          <h2 id="request-list-title">
            {isAdmin ? "Submitted requests" : "Request history"}
          </h2>
          <button type="button" className="secondary-button" onClick={refreshRequests} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <p>Loading loan requests...</p>
        ) : requests.length === 0 ? (
          <p className="empty-requests">
            {isAdmin ? "There are no loan requests to review." : "You have not submitted any loan requests yet."}
          </p>
        ) : (
          <div className="request-cards">
            {requests.map((request) => {
              const requestId = getRequestId(request);
              const isPending = request.status === "PENDING";

              return (
                <article className="request-card" key={requestId}>
                  <div className="request-card-heading">
                    <div>
                      <h3>{request.loanType} loan</h3>
                      <p className="request-reference">Request {requestId}</p>
                    </div>
                    <span className={`status-badge status-${request.status.toLowerCase()}`}>
                      {request.status}
                    </span>
                  </div>

                  {isAdmin && request.user && (
                    <p className="request-owner">
                      Applicant: {request.user.name || request.user.email || request.user}
                    </p>
                  )}

                  <dl className="request-details">
                    <div><dt>Amount</dt><dd>{Number(request.amount).toLocaleString()}</dd></div>
                    <div><dt>Tenure</dt><dd>{request.tenureMonths} months</dd></div>
                    <div><dt>Submitted</dt><dd>{new Date(request.createdAt).toLocaleDateString()}</dd></div>
                    <div className="request-purpose-detail"><dt>Purpose</dt><dd>{request.purpose}</dd></div>
                  </dl>

                  {request.remarks && (
                    <p className="request-remarks"><strong>Review remarks:</strong> {request.remarks}</p>
                  )}

                  {!isAdmin && isPending && (
                    <div className="request-card-actions">
                      <button type="button" className="secondary-button" onClick={() => startEditing(request)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => handleCancel(requestId)}
                        disabled={busyRequestId === requestId}
                      >
                        {busyRequestId === requestId ? "Cancelling..." : "Cancel request"}
                      </button>
                    </div>
                  )}

                  {isAdmin && isPending && (
                    <div className="review-actions">
                      <label>
                        Remarks
                        <textarea
                          rows="2"
                          value={remarks[requestId] || ""}
                          onChange={(event) => setRemarks((previous) => ({
                            ...previous,
                            [requestId]: event.target.value,
                          }))}
                          placeholder="Required when rejecting"
                        />
                      </label>
                      <div className="request-card-actions">
                        <button
                          type="button"
                          onClick={() => handleReview(requestId, "APPROVED")}
                          disabled={busyRequestId === requestId}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="danger-button"
                          onClick={() => handleReview(requestId, "REJECTED")}
                          disabled={busyRequestId === requestId}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default RequestsPage;
