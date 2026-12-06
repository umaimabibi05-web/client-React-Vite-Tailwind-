import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import PageShell from '../components/PageShell';
import StatusPill from '../components/StatusPill';
import VerifiedBadge from '../components/VerifiedBadge';
import { useAuth } from '../context/AuthContext';
import { useSocketEvent } from '../context/NotificationContext';

const newKey = () =>
  crypto.randomUUID ? crypto.randomUUID() : `k-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const STEPS = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

// The server tells us WHICH moves are allowed; this only decides the button text
function actionLabel(status, role, current) {
  if (status === 'Cancelled') return role === 'provider' && current === 'Requested' ? 'Decline job' : 'Cancel booking';
  return { Accepted: 'Accept job', 'On the way': "I'm on the way", 'In Progress': 'Start work', Completed: 'Mark completed' }[status] || status;
}

function Stepper({ status }) {
  const current = STEPS.indexOf(status); // -1 when cancelled
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Booking progress">
      {STEPS.map((s, i) => {
        const done = current >= i;
        return (
          <li key={s} className="text-center">
            <div className={`mx-auto h-2 rounded-full ${done ? 'bg-teal' : 'bg-line'}`} />
            <p className={`mt-1.5 text-xs sm:text-sm ${done ? 'font-semibold text-teal-deep' : 'text-ink/50'}`}>{s}</p>
          </li>
        );
      })}
    </ol>
  );
}

export default function BookingDetail() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [balance, setBalance] = useState(null);
  const [paying, setPaying] = useState(false);
  const [payMsg, setPayMsg] = useState({ type: '', text: '' });
  // One key per payment attempt. We keep it until the attempt is settled, so a retry
  // (double click, bad network) is recognised by the server and never charges twice.
  const idemKey = useRef(null);

  const load = useCallback(() => {
    api
      .get(`/bookings/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load this booking'));
  }, [id]);

  useEffect(load, [load]);

  // Live: when the server says THIS booking changed (or was paid), reload it
  useSocketEvent('booking:status', (e) => e.bookingId === id && load());
  useSocketEvent('booking:paid', (e) => e.bookingId === id && load());

  const needsPayment = user.role === 'customer' && data?.booking.status === 'Completed' && !data?.payment;
  useEffect(() => {
    if (needsPayment) api.get('/wallet').then((res) => setBalance(res.data.balance)).catch(() => {});
  }, [needsPayment]);

  const pay = async () => {
    if (!idemKey.current) idemKey.current = newKey();
    setPaying(true);
    setPayMsg({ type: '', text: '' });
    try {
      const res = await api.post(`/bookings/${id}/pay`, null, { headers: { 'Idempotency-Key': idemKey.current } });
      idemKey.current = null; // finished: the next payment (if any) gets a fresh key
      setBalance(res.data.balance);
      refreshUser();
      load();
    } catch (err) {
      const status = err.response?.status;
      if (!err.response) {
        // network problem: we do NOT know if it went through. Keep the key so a retry is safe.
        setPayMsg({ type: 'error', text: 'Connection problem. Press Pay again; you will not be charged twice.' });
      } else {
        if (status !== 409) idemKey.current = null; // the server rejected it, so nothing was charged
        if (status === 402) setBalance(err.response.data.balance);
        setPayMsg({ type: 'error', text: err.response.data?.message || 'Payment failed' });
        if (status === 409) load();
      }
    } finally {
      setPaying(false);
    }
  };

  const move = async (status, note) => {
    setBusy(true);
    setMessage({ type: '', text: '' });
    try {
      await api.patch(`/bookings/${id}/status`, { status, note });
      setCancelling(false);
      setReason('');
      load(); // reload booking + history so the timeline shows the new row
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not update the booking' });
      load();
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <PageShell title="Booking">
        <p role="alert" className="rounded-xl bg-danger/10 p-5 text-danger">{error}</p>
        <p className="mt-4"><Link to="/bookings" className="font-semibold text-teal underline">Back to bookings</Link></p>
      </PageShell>
    );
  }
  if (!data) return <PageShell title="Booking"><p>Loading…</p></PageShell>;

  const { booking: b, history, allowedActions } = data;
  const canCancel = allowedActions.includes('Cancelled');
  const forward = allowedActions.filter((s) => s !== 'Cancelled');

  return (
    <PageShell title={b.trackingNumber}>
      <div className="rounded-xl border border-line bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-xl font-bold">{b.serviceName}</p>
          <StatusPill status={b.status} />
        </div>

        <div className="mt-5">
          {b.status === 'Cancelled' ? (
            <p className="rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
              <strong>Cancelled:</strong> {b.cancellationReason}
            </p>
          ) : (
            <Stepper status={b.status} />
          )}
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-ink/60">When</dt>
            <dd className="font-semibold">{new Date(b.scheduledAt).toLocaleString()}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/60">Starting price</dt>
            <dd className="font-semibold">PKR {b.pricePkr.toLocaleString()}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/60">Address</dt>
            <dd className="font-semibold">{b.address}, {b.area}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/60">Provider</dt>
            <dd className="flex flex-wrap items-center gap-2 font-semibold">
              {b.provider?.name}
              {b.provider?.provider?.verificationStatus === 'verified' && <VerifiedBadge />}
            </dd>
          </div>
          {user.role !== 'customer' && (
            <div>
              <dt className="text-sm text-ink/60">Customer</dt>
              <dd className="font-semibold">{b.customer?.name} {b.customer?.phone && `· ${b.customer.phone}`}</dd>
            </div>
          )}
          {b.notes && (
            <div className="sm:col-span-2">
              <dt className="text-sm text-ink/60">Notes</dt>
              <dd>{b.notes}</dd>
            </div>
          )}
        </dl>

        {(forward.length > 0 || canCancel) && (
          <div className="mt-6 space-y-3 border-t border-line pt-5">
            <div className="flex flex-wrap gap-3">
              {forward.map((s) => (
                <button key={s} disabled={busy} onClick={() => move(s)} className="rounded-lg bg-teal px-5 py-2.5 font-semibold text-white hover:bg-teal-deep disabled:opacity-60">
                  {actionLabel(s, user.role, b.status)}
                </button>
              ))}
              {canCancel && !cancelling && (
                <button onClick={() => setCancelling(true)} className="rounded-lg border border-danger px-5 py-2.5 font-semibold text-danger hover:bg-danger/10">
                  {actionLabel('Cancelled', user.role, b.status)}
                </button>
              )}
            </div>

            {cancelling && (
              <div className="space-y-3">
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={2}
                  maxLength={300}
                  aria-label="Cancellation reason"
                  placeholder="Why are you cancelling? (required)"
                  className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-teal"
                />
                <div className="flex gap-3">
                  <button disabled={busy || reason.trim().length < 5} onClick={() => move('Cancelled', reason)} className="rounded-lg bg-danger px-5 py-2.5 font-semibold text-white disabled:opacity-40">
                    Confirm cancellation
                  </button>
                  <button onClick={() => setCancelling(false)} className="rounded-lg border border-line px-5 py-2.5 font-medium">Keep booking</button>
                </div>
              </div>
            )}
          </div>
        )}

        {message.text && (
          <p role="alert" className="mt-4 rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{message.text}</p>
        )}
      </div>

      {(needsPayment || data.payment) && (
        <section className="mt-6 rounded-xl border border-line bg-white p-5">
          <h2 className="font-display text-xl font-bold">Payment</h2>
          {data.payment ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <p>
                <span className="rounded-full bg-teal/10 px-2.5 py-0.5 text-sm font-semibold text-teal-deep">Paid</span>{' '}
                PKR {data.payment.amount.toLocaleString()} · {new Date(data.payment.paidAt).toLocaleString()}
              </p>
              <Link to={`/bookings/${b._id}/receipt`} className="rounded-lg bg-teal px-4 py-2 font-semibold text-white hover:bg-teal-deep">
                View receipt
              </Link>
            </div>
          ) : (
            <div className="mt-2 space-y-3">
              <p>
                Amount due: <strong>PKR {b.pricePkr.toLocaleString()}</strong>
                {balance !== null && <span className="text-ink/60"> · Wallet balance: PKR {balance.toLocaleString()}</span>}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button disabled={paying} onClick={pay} className="rounded-lg bg-teal px-5 py-2.5 font-semibold text-white hover:bg-teal-deep disabled:opacity-60">
                  {paying ? 'Paying…' : `Pay PKR ${b.pricePkr.toLocaleString()} from wallet`}
                </button>
                <Link to="/wallet" className="text-sm font-semibold text-teal underline">Top up wallet</Link>
              </div>
              {payMsg.text && <p role="alert" className="rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{payMsg.text}</p>}
            </div>
          )}
        </section>
      )}

      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <h2 className="font-display text-xl font-bold">Status history</h2>
        <ol className="mt-4 space-y-4">
          {history.map((h, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-1.5 size-3 shrink-0 rounded-full bg-marigold" />
              <div>
                <p className="font-semibold">
                  {h.toStatus} <span className="font-normal text-ink/60">by {h.changedByRole}</span>
                </p>
                <p className="text-sm text-ink/60">{new Date(h.createdAt).toLocaleString()}</p>
                {h.note && <p className="mt-0.5 text-sm">{h.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-6 text-sm"><Link to="/bookings" className="font-semibold text-teal underline">Back to bookings</Link></p>
    </PageShell>
  );
}
