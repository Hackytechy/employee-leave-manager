const DOT = {
  Pending: '●',
  Approved: '✓',
  Rejected: '✕',
  Cancelled: '–',
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge-${status.toLowerCase()}`}>
      <span aria-hidden="true">{DOT[status] || '●'}</span>
      {status}
    </span>
  );
}
