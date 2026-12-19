const labels = { DRAFT: 'Draft', PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected', CANCELLED: 'Cancelled' };

export function StatusBadge({ status }) {
  return <span className={`status-badge status-${String(status).toLowerCase()}`}>{labels[status] || status}</span>;
}
