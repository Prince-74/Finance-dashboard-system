import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import type { Role, User } from '../api/types';

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'viewer' as Role,
    isActive: true,
  });

  const load = useCallback(async () => {
    setError(null);
    const env = await apiRequest<{ users: User[] }>('/users');
    setUsers(env.data.users);
  }, []);

  useEffect(() => {
    void load().catch((e) => setError(e instanceof Error ? e.message : 'Failed to load users'));
  }, [load]);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiRequest('/users', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          isActive: form.isActive,
        }),
      });
      setForm({ name: '', email: '', password: '', role: 'viewer', isActive: true });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function patchUser(u: User, patch: Partial<Pick<User, 'role' | 'isActive' | 'name'>>) {
    setError(null);
    try {
      await apiRequest(`/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    }
  }

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Users (admin)</h1>
      {error ? <div className="error-banner">{error}</div> : null}

      <div className="card">
        <h2>Create user</h2>
        <form onSubmit={createUser}>
          <div className="filters">
            <div className="row">
              <label>Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="row">
              <label>Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="row">
              <label>Password</label>
              <input
                type="password"
                minLength={6}
                required
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              />
            </div>
            <div className="row">
              <label>Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
              >
                <option value="viewer">viewer</option>
                <option value="analyst">analyst</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="row">
              <label>Active</label>
              <select
                value={form.isActive ? 'yes' : 'no'}
                onChange={(e) =>
                  setForm((f) => ({ ...f, isActive: e.target.value === 'yes' }))
                }
              >
                <option value="yes">yes</option>
                <option value="no">no</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Create
          </button>
        </form>
      </div>

      <div className="card">
        <h2>All users</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="muted" title={u.id}>
                    {u.id.slice(-8)}
                  </td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) =>
                        void patchUser(u, { role: e.target.value as Role })
                      }
                    >
                      <option value="viewer">viewer</option>
                      <option value="analyst">analyst</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>{u.isActive ? 'yes' : 'no'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() => void patchUser(u, { isActive: !u.isActive })}
                    >
                      Toggle active
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
