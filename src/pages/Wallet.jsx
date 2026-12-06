import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import PageShell from '../components/PageShell';
import { useAuth } from '../context/AuthContext';

const PRESETS = [1000, 2000, 5000];

export default function Wallet() {
  const { refreshUser } = useAuth();
  const [balance, setBalance] = useState(null);
  const [payments, setPayments] = useState([]);
  const [custom, setCustom] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/wallet').then((res) => {
      setBalance(res.data.balance);
      setPayments(res.data.payments);
    });
  }, []);

  const topUp = async (amount) => {
    setBusy(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await api.post('/wallet/topup', { amount });
      setBalance(res.data.balance);
      setCustom('');
      setMessage({ type: 'ok', text: `Added PKR ${amount.toLocaleString()} (simulated).` });
      refreshUser();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Top-up failed' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell title="Sahulat Wallet">
      <div className="rounded-xl border border-line bg-white p-5">
        <p className="text-sm text-ink/60">Balance</p>
        <p className="mt-1 font-display text-4xl font-bold">{balance === null ? '…' : `PKR ${balance.toLocaleString()}`}</p>
        <p className="mt-1 text-sm text-ink/60">Simulated money. No real payment happens.</p>

        <div className="mt-5 flex flex-wrap gap-2">
          {PRESETS.map((a) => (
            <button key={a} disabled={busy} onClick={() => topUp(a)} className="rounded-lg border border-line px-4 py-2 font-medium hover:border-teal disabled:opacity-60">
              + {a.toLocaleString()}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            min="100"
            max="50000"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Other amount (100 to 50,000)"
            aria-label="Top-up amount"
            className="w-full rounded-lg border border-line px-3.5 py-2.5 outline-none focus:border-teal sm:max-w-xs"
          />
          <button disabled={busy || !custom} onClick={() => topUp(Number(custom))} className="rounded-lg bg-teal px-5 py-2.5 font-semibold text-white hover:bg-teal-deep disabled:opacity-60">
            Add
          </button>
        </div>
        {message.text && (
          <p role="alert" className={`mt-4 rounded-lg px-3.5 py-2.5 text-sm ${message.type === 'ok' ? 'bg-teal/10 text-teal-deep' : 'bg-danger/10 text-danger'}`}>
            {message.text}
          </p>
        )}
      </div>

      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <h2 className="font-display text-xl font-bold">Payments</h2>
        {payments.length === 0 ? (
          <p className="mt-2 text-ink/70">No payments yet. You can pay once a booking is completed.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{p.serviceName} · {p.trackingNumber}</p>
                  <p className="text-sm text-ink/60">{new Date(p.paidAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">− PKR {p.amount.toLocaleString()}</p>
                  <Link to={`/bookings/${p.bookingId}/receipt`} className="text-sm font-semibold text-teal underline">Receipt</Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-6 text-sm"><Link to="/" className="font-semibold text-teal underline">Back to dashboard</Link></p>
    </PageShell>
  );
}
