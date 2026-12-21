import { useState } from 'react';
import Spinner from './Spinner';

export default function UserForm({ mode, initialValues, managers, onSubmit, onCancel }) {
  const [name, setName] = useState(initialValues?.name || '');
  const [email, setEmail] = useState(initialValues?.email || '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(initialValues?.role || 'employee');
  const [manager, setManager] = useState(initialValues?.manager?._id || initialValues?.manager || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'create') {
        await onSubmit({ name, email, password, role, manager: manager || undefined });
      } else {
        await onSubmit({ role, manager: manager || null });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="form-error">{error}</div>}

      {mode === 'create' && (
        <>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </>
      )}

      {mode === 'edit' && (
        <p className="muted" style={{ marginTop: 0 }}>
          Editing {initialValues?.name} ({initialValues?.email})
        </p>
      )}

      <div className="field">
        <label htmlFor="role">Role</label>
        <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="manager">Manager</label>
        <select id="manager" value={manager} onChange={(e) => setManager(e.target.value)}>
          <option value="">None</option>
          {managers.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name} ({m.role})
            </option>
          ))}
        </select>
      </div>

      <div className="flex-between">
        <button type="button" className="btn btn-glass" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? <Spinner size={14} /> : mode === 'create' ? 'Create user' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
