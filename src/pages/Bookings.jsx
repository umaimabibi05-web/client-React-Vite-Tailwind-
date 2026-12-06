import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import PageShell from '../components/PageShell';
import StatusPill from '../components/StatusPill';
import { useAuth } from '../context/AuthContext';
import { useSocketEvent } from '../context/NotificationContext';

const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];
const TITLES = { customer: 'My bookings', provider: 'My jobs', admin: 'All bookings' };

export default function Bookings() {
  const { user } = useAuth();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ bookings: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0); // bumping this reloads the list

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .get('/bookings', { params: { status: status || undefined, search: search || undefined, page } })
        .then((res) => { setData(res.data); setError(''); })
        .catch((err) => setError(err.response?.data?.message || 'Could not load bookings'))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [status, search, page, tick]);

  // Live: new job, status change or payment -> refresh the list
  useSocketEvent('job:new', () => setTick((t) => t + 1));
  useSocketEvent('booking:status', () => setTick((t) => t + 1));
  useSocketEvent('booking:paid', () => setTick((t) => t + 1));

  // "the other person" differs by role
  const otherParty = (b) => (user.role === 'provider' ? b.customer?.name : b.provider?.name);

  return (
    <PageShell title={TITLES[user.role]} wide>
      <div className="flex flex-wrap gap-2">
        {['', ...STATUSES].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => { setStatus(s); setPage(1); }}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${status === s ? 'border-teal bg-teal text-white' : 'border-line bg-white hover:border-teal'}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        placeholder="Search tracking number, e.g. SH-2026-0001"
        aria-label="Search by tracking number"
        className="mt-4 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 outline-none focus:border-teal sm:max-w-sm"
      />

      {error && <p role="alert" className="mt-4 rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{error}</p>}

      <ul className="mt-6 space-y-3">
        {loading && <li className="text-ink/60">Loading…</li>}
        {!loading && data.bookings.length === 0 && (
          <li className="rounded-xl border border-line bg-white p-5 text-ink/70">
            No bookings here yet.{' '}
            {user.role === 'customer' && (
              <Link to="/providers" className="font-semibold text-teal underline">Find a provider</Link>
            )}
          </li>
        )}
        {data.bookings.map((b) => (
          <li key={b._id}>
            <Link to={`/bookings/${b._id}`} className="block rounded-xl border border-line bg-white p-4 hover:border-teal">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold">{b.trackingNumber}</span>
                <span className="flex items-center gap-2">
                  {b.paid && <span className="rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-semibold text-teal-deep">Paid</span>}
                  <StatusPill status={b.status} />
                </span>
              </div>
              <p className="mt-1">{b.serviceName} · {otherParty(b)}</p>
              <p className="text-sm text-ink/60">
                {new Date(b.scheduledAt).toLocaleString()} · {b.area}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {data.pages > 1 && (
        <div className="mt-6 flex items-center gap-3">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-line bg-white px-4 py-2 disabled:opacity-40">Previous</button>
          <span className="text-sm text-ink/70">Page {page} of {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="rounded-lg border border-line bg-white px-4 py-2 disabled:opacity-40">Next</button>
        </div>
      )}
    </PageShell>
  );
}
