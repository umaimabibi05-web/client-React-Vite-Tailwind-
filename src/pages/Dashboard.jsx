import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TopBar from '../components/TopBar';
import VerifiedBadge from '../components/VerifiedBadge';

// What each role can do from home: a link, a short title and one line on what it does
const ACTIONS = {
  customer: [
    ['/providers', 'Find a provider', 'Browse verified providers and book a time.'],
    ['/bookings', 'My bookings', 'Follow each booking live and see its history.'],
    ['/wallet', 'My wallet', 'Check your balance, top up and see payments.'],
  ],
  provider: [
    ['/bookings', 'My jobs', 'Accept jobs and move them through to Completed.'],
    ['/provider/verification', 'Verification and documents', 'Upload documents and see your review status.'],
  ],
  admin: [
    ['/admin', 'Marketplace dashboard', 'Bookings by status, category and area, plus revenue.'],
    ['/bookings', 'All bookings', 'Search every booking in the marketplace.'],
    ['/admin/providers', 'Verify providers', 'Open documents, then verify or reject.'],
  ],
};

export default function Dashboard() {
  const { user, refreshUser } = useAuth();

  // The balance can change after a payment, so ask the server again when this page opens
  useEffect(() => {
    refreshUser();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const status = user.provider?.verificationStatus;

  return (
    <div className="min-h-screen">
      <TopBar />

      {/* welcome banner on the same skyline as the front page */}
      <section
        className="relative overflow-hidden bg-teal-deep bg-cover bg-top text-white"
        style={{ backgroundImage: "url('/hero-bg.svg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 to-black/5" />
        <div className="relative mx-auto max-w-5xl px-5 pt-10 pb-24 sm:pb-32">
          <h1 className="flex flex-wrap items-center gap-3 font-display text-3xl font-bold sm:text-4xl">
            Hello, {user.name}
            {status === 'verified' && <VerifiedBadge />}
          </h1>
          <p className="mt-2 text-white/85">
            Signed in as <strong className="capitalize">{user.role}</strong> · {user.email}
          </p>
        </div>
      </section>

      <main className="relative mx-auto -mt-14 max-w-5xl px-5 pb-16">
        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
            <dt className="text-sm text-ink/60">Area</dt>
            <dd className="mt-1 text-lg font-semibold">{user.area || 'Not set'}</dd>
          </div>
          {user.role === 'customer' && (
            <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
              <dt className="text-sm text-ink/60">Wallet balance</dt>
              <dd className="mt-1 text-lg font-semibold">PKR {user.walletBalance?.toLocaleString()}</dd>
            </div>
          )}
          {status && (
            <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
              <dt className="text-sm text-ink/60">Verification</dt>
              <dd className="mt-1 text-lg font-semibold capitalize">{status}</dd>
            </div>
          )}
        </dl>

        <h2 className="mt-10 font-display text-xl font-bold">Where to next</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(ACTIONS[user.role] || []).map(([to, title, text]) => (
            <li key={to + title}>
              <Link to={to} className="block h-full rounded-xl border border-line bg-white p-5 hover:border-teal hover:shadow-sm">
                <p className="font-display text-lg font-bold text-teal-deep">{title}</p>
                <p className="mt-1 text-ink/70">{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
