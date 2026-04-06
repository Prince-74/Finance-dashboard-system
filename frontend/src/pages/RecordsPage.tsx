import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import type { PaginatedRecords, RecordItem, User } from '../api/types';
import { useAuth } from '../context/AuthContext';

export function RecordsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [data, setData] = useState<PaginatedRecords | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState<'' | 'income' | 'expense'>('');
  const [filterUserId, setFilterUserId] = useState('');

  const [amount, setAmount] = useState('');
  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [formCategory, setFormCategory] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [ownerUserId, setOwnerUserId] = useState('');

  const load = useCallback(async () => {
    setError(null);
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '10');
    if (dateFrom) params.set('dateFrom', dateFrom);
    if (dateTo) params.set('dateTo', dateTo);
    if (category) params.set('category', category);
    if (type) params.set('type', type);
    if (isAdmin && filterUserId) params.set('userId', filterUserId);

    const env = await apiRequest<PaginatedRecords>(`/records?${params.toString()}`);
    setData(env.data);
  }, [page, dateFrom, dateTo, category, type, filterUserId, isAdmin]);

  useEffect(() => {
    void load().catch((e) => setError(e instanceof Error ? e.message : 'Failed to load records'));
  }, [load]);

  useEffect(() => {
    if (!isAdmin) return;

    const loadUsers = async () => {
      try {
        const env = await apiRequest<{ users: User[] }>('/users');
        setUsers(env.data.users);
      } catch {
        setUsers([]);
      }
    };

    void loadUsers();
  }, [isAdmin]);

  async function createRecord(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const body: Record<string, unknown> = {
      amount: Number(amount),
      type: formType,
      category: formCategory,
      date: new Date(formDate).toISOString(),
      note,
    };
    if (isAdmin && ownerUserId) body.userId = ownerUserId;
    try {
      await apiRequest('/records', { method: 'POST', body: JSON.stringify(body) });
      setAmount('');
      setFormCategory('');
      setNote('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function removeRecord(id: string) {
    if (!window.confirm('Soft-delete this record?')) return;
    setError(null);
    try {
      await apiRequest(`/records/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Financial records</h1>
      {error ? <div className="error-banner">{error}</div> : null}

      {isAdmin ? (
        <div className="card">
          <h2>New record (admin)</h2>
          <form onSubmit={createRecord}>
            <div className="filters">
              <div className="row">
                <label>Amount</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className="row">
                <label>Type</label>
                <select value={formType} onChange={(e) => setFormType(e.target.value as 'income' | 'expense')}>
                  <option value="income">income</option>
                  <option value="expense">expense</option>
                </select>
              </div>
              <div className="row">
                <label>Category</label>
                <input required value={formCategory} onChange={(e) => setFormCategory(e.target.value)} />
              </div>
              <div className="row">
                <label>Date</label>
                <input type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)} />
              </div>
              <div className="row">
                <label>Owner (optional)</label>
                <select value={ownerUserId} onChange={(e) => setOwnerUserId(e.target.value)}>
                  <option value="">Me (admin)</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} - {u.email} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="row">
              <label>Note</label>
              <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary">
              Create
            </button>
          </form>
        </div>
      ) : null}

      <div className="card">
        <h2>Filters</h2>
        <div className="filters">
          <div className="row">
            <label>From</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="row">
            <label>To</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          <div className="row">
            <label>Category</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} />
          </div>
          <div className="row">
            <label>Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as '' | 'income' | 'expense')}>
              <option value="">any</option>
              <option value="income">income</option>
              <option value="expense">expense</option>
            </select>
          </div>
          {isAdmin ? (
            <div className="row">
              <label>User</label>
              <select value={filterUserId} onChange={(e) => setFilterUserId(e.target.value)}>
                <option value="">all users</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} - {u.email}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        <button type="button" className="btn-ghost btn-sm" onClick={() => setPage(1)}>
          Apply (reset page)
        </button>
      </div>

      <div className="card">
        <h2>Results</h2>
        {!data ? (
          <p className="muted">Loading…</p>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Amount</th>
                    {isAdmin ? <th>User</th> : null}
                    <th>Note</th>
                    {isAdmin ? <th /> : null}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((r: RecordItem) => (
                    <tr key={r.id}>
                      <td>{new Date(r.date).toLocaleDateString()}</td>
                      <td>{r.type}</td>
                      <td>{r.category}</td>
                      <td>{r.amount.toFixed(2)}</td>
                      {isAdmin ? <td className="muted">{r.userId.slice(-6)}</td> : null}
                      <td>{r.note}</td>
                      {isAdmin ? (
                        <td>
                          <button type="button" className="btn-danger btn-sm" onClick={() => void removeRecord(r.id)}>
                            Delete
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <button type="button" className="btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span className="muted">
                Page {data.pagination.page} of {Math.max(1, data.pagination.totalPages)} ({data.pagination.total} total)
              </span>
              <button
                type="button"
                className="btn-ghost btn-sm"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
