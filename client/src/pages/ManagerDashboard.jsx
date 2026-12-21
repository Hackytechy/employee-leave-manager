import { useEffect, useState, useCallback } from 'react';
import axiosClient from '../api/axiosClient';
import LeaveRequestTable from '../components/LeaveRequestTable';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { getErrorMessage } from '../utils/formatError';

export default function ManagerDashboard() {
  const [tab, setTab] = useState('Pending');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [rejecting, setRejecting] = useState(null);

  const loadRequests = useCallback(async (currentTab) => {
    const query = currentTab === 'Pending' ? '?status=Pending' : '';
    const { data } = await axiosClient.get(`/leaves/team${query}`);
    setRequests(data.leaveRequests);
  }, []);

  useEffect(() => {
    setLoading(true);
    setActionError('');
    loadRequests(tab).finally(() => setLoading(false));
  }, [tab, loadRequests]);

  const handleApprove = async (request) => {
    setActionError('');
    try {
      await axiosClient.patch(`/leaves/${request._id}/decision`, { decision: 'Approved' });
      await loadRequests(tab);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not approve this request.');
    }
  };

  const submitRejection = async (comment) => {
    await axiosClient.patch(`/leaves/${rejecting._id}/decision`, { decision: 'Rejected', comment });
    setRejecting(null);
    await loadRequests(tab);
  };

  return (
    <>
      <div className="flex-between">
        <h1 className="section-title">Team leave requests</h1>
        <div className="tabs glass">
          {['Pending', 'All'].map((t) => (
            <button
              key={t}
              className={`tab-btn${tab === t ? ' active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="glass glass-strong card animate-in">
        {actionError && <div className="form-error">{actionError}</div>}
        {loading ? (
          <div className="page-center" style={{ minHeight: '20vh' }}>
            <Spinner size={24} />
          </div>
        ) : (
          <LeaveRequestTable
            requests={requests}
            showEmployee
            onApprove={handleApprove}
            onReject={(request) => setRejecting(request)}
            emptyMessage={tab === 'Pending' ? 'No pending requests right now' : 'No requests yet'}
          />
        )}
      </div>

      {rejecting && (
        <RejectModal
          request={rejecting}
          onClose={() => setRejecting(null)}
          onSubmit={submitRejection}
        />
      )}
    </>
  );
}

function RejectModal({ request, onClose, onSubmit }) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('A comment is required when rejecting a request.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(comment.trim());
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reject this request.'));
      setSubmitting(false);
    }
  };

  return (
    <Modal title={`Reject ${request.employee?.name || 'this'}'s request`} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}
        <div className="field">
          <label htmlFor="comment">Comment (required)</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            autoFocus
          />
        </div>
        <div className="flex-between">
          <button type="button" className="btn btn-glass" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-danger" disabled={submitting}>
            {submitting ? 'Rejecting…' : 'Reject request'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
