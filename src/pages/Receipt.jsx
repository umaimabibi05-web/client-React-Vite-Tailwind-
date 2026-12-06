import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import PageShell from '../components/PageShell';
import VerifiedBadge from '../components/VerifiedBadge';

function Row({ label, children }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-ink/60">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function Receipt() {
  const { id } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/bookings/${id}/receipt`)
      .then((res) => setReceipt(res.data.receipt))
      .catch((err) => setError(err.response?.data?.message || 'Could not load the receipt'));
  }, [id]);

  if (error) {
    return (
      <PageShell title="Receipt">
        <p role="alert" className="rounded-xl bg-danger/10 p-5 text-danger">{error}</p>
        <p className="mt-4"><Link to={`/bookings/${id}`} className="font-semibold text-teal underline">Back to booking</Link></p>
      </PageShell>
    );
  }
  if (!receipt) return <PageShell title="Receipt"><p>Loading…</p></PageShell>;

  return (
    <PageShell title="Receipt">
      <article className="rounded-xl border border-line bg-white p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-xl font-bold text-teal-deep">Sahulat</p>
            <p className="text-sm text-ink/60">Payment receipt</p>
          </div>
          <span className="rounded-full bg-teal px-3 py-1 text-sm font-semibold text-white">PAID</span>
        </div>

        <p className="mt-6 text-sm text-ink/60">Amount paid</p>
        <p className="font-display text-4xl font-bold">
          {receipt.currency} {receipt.amount.toLocaleString()}
        </p>

        <dl className="mt-6 divide-y divide-line border-t border-line">
          <Row label="Receipt no.">{receipt.receiptNumber}</Row>
          <Row label="Tracking no.">{receipt.trackingNumber}</Row>
          <Row label="Paid on">{new Date(receipt.paidAt).toLocaleString()}</Row>
          <Row label="Payment method">Sahulat Wallet</Row>
          <Row label="Service">{receipt.serviceName} ({receipt.category})</Row>
          <Row label="Scheduled">{new Date(receipt.scheduledAt).toLocaleString()}</Row>
          <Row label="Address">{receipt.address}, {receipt.area}</Row>
          <Row label="Customer">{receipt.customer.name}</Row>
          <Row label="Provider">
            <span className="inline-flex flex-wrap items-center justify-end gap-2">
              {receipt.provider.name}
              {receipt.provider.verified && <VerifiedBadge />}
            </span>
          </Row>
          {receipt.balanceAfter !== undefined && (
            <Row label="Wallet balance after">PKR {receipt.balanceAfter.toLocaleString()}</Row>
          )}
        </dl>

        <p className="mt-6 text-xs text-ink/50">Simulated payment for the FemHack 2026 demo. No real money was moved.</p>
      </article>

      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        <button onClick={() => window.print()} className="rounded-lg bg-teal px-5 py-2.5 font-semibold text-white hover:bg-teal-deep">
          Print receipt
        </button>
        <Link to={`/bookings/${id}`} className="rounded-lg border border-line bg-white px-5 py-2.5 font-medium hover:border-teal">
          Back to booking
        </Link>
      </div>
    </PageShell>
  );
}
