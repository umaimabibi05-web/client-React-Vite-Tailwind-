import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import PageShell from '../components/PageShell';
import StatusPill from '../components/StatusPill';
import { useSocketEvent } from '../context/NotificationContext';

const pkr = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;
const EMPTY_FILTERS = { status: '', category: '', area: '', from: '', to: '', search: '' };
const inputCls = 'rounded-lg border border-line bg-white px-3 py-2 outline-none focus:border-teal';

// One number with a label
function Kpi({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
    </div>
  );
}

// Horizontal bars drawn with plain CSS (no chart library needed). Each row also prints its number,
// so the chart can be read without relying on bar length or colour.
function BarList({ title, rows, labelKey, valueKey = 'count', format = (n) => n, empty = 'No data for these filters' }) {
  const max = Math.max(1, ...rows.map((r) => r[valueKey]));
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {rows.length === 0 && <p className="mt-3 text-sm text-ink/60">{empty}</p>}
      <ul className="mt-3 space-y-2.5">
        {rows.map((r) => (
          <li key={r[labelKey]}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="truncate">{r[labelKey]}</span>
              <span className="font-semibold tabular-nums">{format(r[valueKey])}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-mist" role="presentation">
              <div className="h-2 rounded-full bg-teal" style={{ width: `${(r[valueKey] / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AdminDashboard() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState(null);
  const [list, setList] = useState({ bookings: [], total: 0, pages: 1 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0); // bumping this reloads the numbers

  const set = (key) => (e) => {
    setFilters((f) => ({ ...f, [key]: e.target.value }));
    setPage(1);
  };

  useEffect(() => {
    setLoading(true);
    // Only send filters that have a value; wait a moment while the admin is still typing
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const t = setTimeout(() => {
      Promise.all([api.get('/admin/stats', { params }), api.get('/admin/bookings', { params: { ...params, page } })])
        .then(([s, l]) => {
          setStats(s.data);
          setList(l.data);
          setError('');
        })
        .catch((err) => setError(err.response?.data?.message || 'Could not load the dashboard'))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page, tick]);

  // Live: any booking or payment change refreshes the numbers
  useSocketEvent('booking:status', () => setTick((t) => t + 1));
  useSocketEvent('booking:paid', () => setTick((t) => t + 1));
  useSocketEvent('job:new', () => setTick((t) => t + 1));

  const hasFilters = Object.values(filters).some(Boolean);
  const opts = stats?.filters || { statuses: [], categories: [], areas: [] };
  const t = stats?.totals;

  return (
    <PageShell title="Marketplace dashboard" wide>
      <p className="-mt-3 mb-5 text-sm text-ink/60">
        Revenue is <strong>simulated</strong>: it is the total of Sahulat Wallet payments, no real money moves.{' '}
        <Link to="/admin/providers" className="font-semibold text-teal underline">Verify providers</Link>
      </p>

      {/* ---------- filters ---------- */}
      <form onSubmit={(e) => e.preventDefault()} className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-3 lg:grid-cols-6">
        <label className="text-sm sm:col-span-3 lg:col-span-2">
          <span className="text-ink/60">Search</span>
          <input type="search" value={filters.search} onChange={set('search')} placeholder="Tracking no. or name" className={`${inputCls} mt-1 w-full`} />
        </label>
        <label className="text-sm">
          <span className="text-ink/60">Status</span>
          <select value={filters.status} onChange={set('status')} className={`${inputCls} mt-1 w-full`}>
            <option value="">All</option>
            {opts.statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-ink/60">Category</span>
          <select value={filters.category} onChange={set('category')} className={`${inputCls} mt-1 w-full`}>
            <option value="">All</option>
            {opts.categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-ink/60">Area</span>
          <select value={filters.area} onChange={set('area')} className={`${inputCls} mt-1 w-full`}>
            <option value="">All</option>
            {opts.areas.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-ink/60">From</span>
          <input type="date" value={filters.from} onChange={set('from')} className={`${inputCls} mt-1 w-full`} />
        </label>
        <label className="text-sm">
          <span className="text-ink/60">To</span>
          <input type="date" value={filters.to} onChange={set('to')} className={`${inputCls} mt-1 w-full`} />
        </label>
        {hasFilters && (
          <button type="button" onClick={() => { setFilters(EMPTY_FILTERS); setPage(1); }} className="self-end rounded-lg border border-line px-4 py-2 text-sm font-medium hover:border-teal">
            Clear filters
          </button>
        )}
      </form>

      {error && <p role="alert" className="mt-4 rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}
      {loading && !stats && <p className="mt-6 text-ink/60">Loading…</p>}

      {stats && (
        <>
          {/* ---------- headline numbers ---------- */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="Bookings" value={t.bookings.toLocaleString()} hint={`${t.completionRate}% completed · ${t.cancellationRate}% cancelled`} />
            <Kpi label="Revenue (simulated)" value={pkr(t.revenue)} hint={`${t.paidBookings} paid bookings`} />
            <Kpi label="Awaiting payment" value={pkr(t.awaitingPayment)} hint="Completed, not yet paid" />
            <Kpi label="Average payment" value={pkr(t.averagePayment)} />
          </div>

          {/* ---------- charts ---------- */}
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <BarList title="Bookings by status" rows={stats.byStatus} labelKey="status" />
            <BarList title="Bookings by category" rows={stats.byCategory} labelKey="category" />
            <BarList title="Bookings by area (top 12)" rows={stats.byArea} labelKey="area" />
            <BarList
              title="Revenue by month (simulated)"
              rows={stats.revenueByMonth}
              labelKey="month"
              valueKey="revenue"
              format={pkr}
              empty="No payments for these filters"
            />
          </div>

          {/* ---------- bookings table ---------- */}
          <section className="mt-8">
            <h2 className="font-display text-lg font-bold">
              Bookings <span className="text-sm font-normal text-ink/60">({list.total} found)</span>
            </h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-white">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-line text-ink/60">
                  <tr>
                    <th className="px-4 py-3 font-medium">Tracking</th>
                    <th className="px-4 py-3 font-medium">Service</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Provider</th>
                    <th className="px-4 py-3 font-medium">Area</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {list.bookings.length === 0 && (
                    <tr><td colSpan="7" className="px-4 py-6 text-ink/60">No bookings match these filters.</td></tr>
                  )}
                  {list.bookings.map((b) => (
                    <tr key={b._id} className="border-b border-line last:border-0 hover:bg-mist/60">
                      <td className="px-4 py-3 font-semibold">
                        <Link to={`/bookings/${b._id}`} className="text-teal-deep underline">{b.trackingNumber}</Link>
                      </td>
                      <td className="px-4 py-3">{b.serviceName}</td>
                      <td className="px-4 py-3">{b.customer?.name}</td>
                      <td className="px-4 py-3">{b.provider?.name}</td>
                      <td className="px-4 py-3">{b.area}</td>
                      <td className="px-4 py-3 tabular-nums">{pkr(b.pricePkr)}</td>
                      <td className="px-4 py-3"><StatusPill status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {list.pages > 1 && (
              <div className="mt-4 flex items-center gap-3">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-line bg-white px-4 py-2 disabled:opacity-40">Previous</button>
                <span className="text-sm text-ink/70">Page {page} of {list.pages}</span>
                <button disabled={page >= list.pages} onClick={() => setPage(page + 1)} className="rounded-lg border border-line bg-white px-4 py-2 disabled:opacity-40">Next</button>
              </div>
            )}
          </section>
        </>
      )}
    </PageShell>
  );
}
