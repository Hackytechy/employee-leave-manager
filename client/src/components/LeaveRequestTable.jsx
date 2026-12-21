import { Avatar, EmptyState } from './Illustrations';
import StatusBadge from './StatusBadge';

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function canCancel(request) {
  if (request.status === 'Pending') return true;
  if (request.status === 'Approved') return new Date(request.startDate) > new Date();
  return false;
}

export default function LeaveRequestTable({
  requests,
  showEmployee = false,
  onCancel,
  onApprove,
  onReject,
  emptyMessage = 'No leave requests yet',
}) {
  if (!requests || requests.length === 0) {
    return <EmptyState label={emptyMessage} />;
  }

  return (
    <div className="table-wrap">
      <table className="glass-table">
        <thead>
          <tr>
            {showEmployee && <th>Employee</th>}
            <th>Type</th>
            <th>Dates</th>
            <th>Days</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Comment</th>
            {(onCancel || onApprove || onReject) && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request._id} className="animate-in">
              {showEmployee && (
                <td>
                  <div className="employee-cell">
                    <Avatar name={request.employee?.name} size={28} />
                    {request.employee?.name || 'Unknown'}
                    {request.teamOverlap?.isWarning && (
                      <span
                        className="badge badge-pending"
                        title={`${request.teamOverlap.overlapCount} of ${request.teamOverlap.teamSize} teammates already approved for overlapping dates`}
                      >
                        ⚠ overlap
                      </span>
                    )}
                  </div>
                </td>
              )}
              <td style={{ textTransform: 'capitalize' }}>{request.leaveType}</td>
              <td>
                {formatDate(request.startDate)} – {formatDate(request.endDate)}
              </td>
              <td>{request.days}</td>
              <td>{request.reason}</td>
              <td>
                <StatusBadge status={request.status} />
              </td>
              <td className="muted">{request.managerComment || '—'}</td>
              {(onCancel || onApprove || onReject) && (
                <td>
                  <div className="row-actions">
                    {onCancel && canCancel(request) && (
                      <button className="btn btn-sm btn-glass" onClick={() => onCancel(request)}>
                        Cancel
                      </button>
                    )}
                    {onApprove && request.status === 'Pending' && (
                      <button className="btn btn-sm btn-success" onClick={() => onApprove(request)}>
                        Approve
                      </button>
                    )}
                    {onReject && request.status === 'Pending' && (
                      <button className="btn btn-sm btn-danger" onClick={() => onReject(request)}>
                        Reject
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
