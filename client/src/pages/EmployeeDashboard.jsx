import { useEffect, useState, useCallback } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import LeaveBalanceCard from '../components/LeaveBalanceCard';
import LeaveRequestForm from '../components/LeaveRequestForm';
import LeaveRequestTable from '../components/LeaveRequestTable';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';

export default function EmployeeDashboard() {
  const { user, refreshUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadRequests = useCallback(async () => {
    const { data } = await axiosClient.get('/leaves/me');
    setRequests(data.leaveRequests);
  }, []);

  useEffect(() => {
    setLoading(true);
    loadRequests().finally(() => setLoading(false));
  }, [loadRequests]);

  const handleApply = async (payload) => {
    await axiosClient.post('/leaves', payload);
    await loadRequests();
    setShowApplyModal(false);
  };

  const handleCancel = async (request) => {
    setActionError('');
    try {
      await axiosClient.patch(`/leaves/${request._id}/cancel`);
      await Promise.all([loadRequests(), refreshUser()]);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not cancel this request.');
    }
  };

  if (loading) {
    return (
      <div className="page-center" style={{ minHeight: '40vh' }}>
        <Spinner size={28} />
      </div>
    );
  }

  return (
    <>
      <div className="flex-between">
        <h1 className="section-title">My leave</h1>
        <button className="btn btn-primary" onClick={() => setShowApplyModal(true)}>
          + Apply for leave
        </button>
      </div>

      <div className="grid grid-3">
        <LeaveBalanceCard leaveType="casual" remaining={user.leaveBalances.casual} delay={0} />
        <LeaveBalanceCard leaveType="sick" remaining={user.leaveBalances.sick} delay={80} />
        <LeaveBalanceCard leaveType="earned" remaining={user.leaveBalances.earned} delay={160} />
      </div>

      <div className="glass glass-strong card animate-in">
        <h2 className="section-title" style={{ marginBottom: '1rem' }}>
          History
        </h2>
        {actionError && <div className="form-error">{actionError}</div>}
        <LeaveRequestTable requests={requests} onCancel={handleCancel} emptyMessage="No leave requests yet" />
      </div>

      {showApplyModal && (
        <Modal title="Apply for leave" onClose={() => setShowApplyModal(false)}>
          <LeaveRequestForm onSubmit={handleApply} onCancel={() => setShowApplyModal(false)} />
        </Modal>
      )}
    </>
  );
}
