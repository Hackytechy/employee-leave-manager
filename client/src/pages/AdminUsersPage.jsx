import { useEffect, useState, useCallback } from 'react';
import axiosClient from '../api/axiosClient';
import { Avatar, EmptyState } from '../components/Illustrations';
import Modal from '../components/Modal';
import UserForm from '../components/UserForm';
import Spinner from '../components/Spinner';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const loadUsers = useCallback(async () => {
    const { data } = await axiosClient.get('/users');
    setUsers(data.users);
  }, []);

  useEffect(() => {
    setLoading(true);
    loadUsers().finally(() => setLoading(false));
  }, [loadUsers]);

  const managers = users.filter((u) => u.role === 'manager' || u.role === 'admin');

  const managerName = (managerId) => {
    const m = users.find((u) => u._id === managerId);
    return m ? m.name : '—';
  };

  const handleCreate = async (payload) => {
    await axiosClient.post('/users', payload);
    await loadUsers();
    setShowCreate(false);
  };

  const handleUpdate = async (payload) => {
    await axiosClient.patch(`/users/${editingUser._id}`, payload);
    await loadUsers();
    setEditingUser(null);
  };

  return (
    <>
      <div className="flex-between">
        <h1 className="section-title">Users</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + Create user
        </button>
      </div>

      <div className="glass glass-strong card animate-in">
        {loading ? (
          <div className="page-center" style={{ minHeight: '20vh' }}>
            <Spinner size={24} />
          </div>
        ) : users.length === 0 ? (
          <EmptyState label="No users yet" />
        ) : (
          <div className="table-wrap">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Manager</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="animate-in">
                    <td>
                      <div className="employee-cell">
                        <Avatar name={u.name} size={28} />
                        {u.name}
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                    <td>{u.manager ? managerName(u.manager) : '—'}</td>
                    <td>
                      <button className="btn btn-sm btn-glass" onClick={() => setEditingUser(u)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <Modal title="Create user" onClose={() => setShowCreate(false)}>
          <UserForm mode="create" managers={managers} onSubmit={handleCreate} onCancel={() => setShowCreate(false)} />
        </Modal>
      )}

      {editingUser && (
        <Modal title="Edit user" onClose={() => setEditingUser(null)}>
          <UserForm
            mode="edit"
            initialValues={editingUser}
            managers={managers.filter((m) => m._id !== editingUser._id)}
            onSubmit={handleUpdate}
            onCancel={() => setEditingUser(null)}
          />
        </Modal>
      )}
    </>
  );
}
