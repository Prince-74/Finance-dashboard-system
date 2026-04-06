import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import type { CategoryRow, DashboardSummary, RecordItem, TrendRow } from '../api/types';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [userIdFilter, setUserIdFilter] = useState('');

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [trends, setTrends] = useState<TrendRow[]>([]);
  const [recent, setRecent] = useState<RecordItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const suffix = isAdmin && userIdFilter ? `?userId=${encodeURIComponent(userIdFilter)}` : '';

  const load = useCallback(async () => {
    setError(null);
    try {
      const [s, c, t, r] = await Promise.all([
        apiRequest<DashboardSummary>(`/dashboard/summary${suffix}`),
        apiRequest<{ categories: CategoryRow[] }>(`/dashboard/category${suffix}`),
        apiRequest<{ trends: TrendRow[] }>(`/dashboard/trends${suffix}`),
        apiRequest<{ transactions: RecordItem[] }>(`/dashboard/recent${suffix}`),
      ]);
      setSummary(s.data);
      setCategories(c.data.categories);
      setTrends(t.data.trends);
      setRecent(r.data.transactions);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load dashboard');
    }
  }, [suffix, isAdmin, userIdFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Dashboard</h1>
      {error ? <div className="error-banner">{error}</div> : null}

      {isAdmin ? (
        <div className="card">
          <h2>Scope</h2>
          <div className="row">
            <label>Optional user ID (admin)</label>
            <input
              value={userIdFilter}
              onChange={(e) => setUserIdFilter(e.target.value)}
              placeholder="Leave empty for all users"
            />
          </div>
          <button type="button" className="btn-primary btn-sm" onClick={() => void load()}>
            Refresh
          </button>
        </div>
      ) : null}

      <div className="grid-3">
        <div className="stat income">
          <div className="label">Total income</div>
          <div className="value">{summary ? summary.totalIncome.toFixed(2) : '—'}</div>
        </div>
        <div className="stat expense">
          <div className="label">Total expense</div>
          <div className="value">{summary ? summary.totalExpense.toFixed(2) : '—'}</div>
        </div>
        <div className="stat net">
          <div className="label">Net balance</div>
          <div className="value">{summary ? summary.netBalance.toFixed(2) : '—'}</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h2>By category</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c, i) => (
                  <tr key={`${c.category}-${c.type}-${i}`}>
                    <td>{c.category}</td>
                    <td>{c.type}</td>
                    <td>{c.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2>Monthly trends</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Income</th>
                  <th>Expense</th>
                </tr>
              </thead>
              <tbody>
                {trends.map((t) => (
                  <tr key={t.period}>
                    <td>{t.period}</td>
                    <td>{t.income.toFixed(2)}</td>
                    <td>{t.expense.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Recent transactions</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.date).toLocaleDateString()}</td>
                  <td>{r.type}</td>
                  <td>{r.category}</td>
                  <td>{r.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
