import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { DOC_TYPE_LABELS, formatSize, openDocument } from '../api/documents';
import PageShell from '../components/PageShell';
import StatusPill from '../components/StatusPill';

const TABS = [
  ['awaiting', 'Awaiting review'],
  ['verified', 'Verified'],
  ['rejected', 'Rejected'],
  ['pending', 'Pending (no documents)'],
  ['all', 'All'],
];

export default function AdminProviders() {
  const [status, setStatus] = useState('awaiting');
  const [search, setSearch] = useState('');
  const [providers, setProviders] = useState([]);
  const [counts, setCounts] = useState({});
  const [services, setServices] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/providers', { params: { status, search: search || undefined } });
      setProviders(res.data.providers);
      setCounts(res.data.counts);
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(load, 250); // wait for the admin to stop typing
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    api.get('/services').then((res) => setServices(Object.fromEntries(res.data.services.map((s) => [s.serviceId, s.name]))));
  }, []);

  const selected = providers.find((p) => p._id === selectedId);

  const review = async (action) => {
    setMessage({ type: '', text: '' });
    try {
      await api.patch(`/admin/providers/${selected._id}/${action}`, action === 'reject' ? { reason } : undefined);
      setMessage({ type: 'ok', text: action === 'verify' ? 'Provider verified.' : 'Provider rejected.' });
      setReason('');
      setSelectedId(null);
      load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  return (
    <PageShell title="Provider verification" wide>
      <div className="flex flex-wrap gap-2">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            onClick={() => { setStatus(value); setSelectedId(null); }}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${status === value ? 'border-teal bg-teal text-white' : 'border-line bg-white hover:border-teal'}`}
          >
            {label}
            {value !== 'all' && counts[value] !== undefined ? ` (${counts[value]})` : ''}
          </button>
        ))}
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, email or area"
        aria-label="Search providers"
        className="mt-4 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 outline-none focus:border-teal sm:max-w-sm"
      />

      {message.text && (
        <p role="alert" className={`mt-4 rounded-lg px-3.5 py-2.5 text-sm ${message.type === 'ok' ? 'bg-teal/10 text-teal-deep' : 'bg-danger/10 text-danger'}`}>
          {message.text}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <ul className="space-y-2">
          {loading && <li className="text-ink/60">Loading…</li>}
          {!loading && providers.length === 0 && <li className="rounded-xl border border-line bg-white p-5 text-ink/70">No providers here.</li>}
          {providers.map((p) => (
            <li key={p._id}>
              <button
                onClick={() => { setSelectedId(p._id); setReason(''); setMessage({ type: '', text: '' }); }}
                className={`w-full rounded-xl border bg-white p-4 text-left hover:border-teal ${selectedId === p._id ? 'border-teal' : 'border-line'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{p.name}</span>
                  <StatusPill status={p.provider.verificationStatus} />
                </div>
                <p className="mt-0.5 text-sm text-ink/60">
                  {services[p.provider.serviceId] || p.provider.serviceId} · {p.area} · {p.provider.documents.length} document(s)
                </p>
              </button>
            </li>
          ))}
        </ul>

        <aside>
          {!selected ? (
            <p className="rounded-xl border border-dashed border-line p-5 text-ink/60">Select a provider to review their documents.</p>
          ) : (
            <div className="rounded-xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">{selected.name}</h2>
                <StatusPill status={selected.provider.verificationStatus} />
              </div>
              <p className="mt-1 text-sm text-ink/70">
                {selected.email} · {selected.phone || 'no phone'} · {services[selected.provider.serviceId] || selected.provider.serviceId}
              </p>
              {selected.provider.rejectionReason && (
                <p className="mt-2 text-sm text-danger">Last rejection: {selected.provider.rejectionReason}</p>
              )}

              <h3 className="mt-5 font-semibold">Documents</h3>
              {selected.provider.documents.length === 0 ? (
                <p className="mt-1 text-sm text-ink/60">No documents uploaded, so this provider cannot be verified yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {selected.provider.documents.map((d) => (
                    <li key={d._id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{d.originalName}</p>
                        <p className="text-xs text-ink/60">{DOC_TYPE_LABELS[d.docType]} · {formatSize(d.size)}</p>
                      </div>
                      <button onClick={() => openDocument(selected._id, d._id)} className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-teal">
                        View
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 space-y-3">
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={2}
                  maxLength={300}
                  placeholder="Reason (required only when rejecting)"
                  aria-label="Rejection reason"
                  className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm outline-none focus:border-teal"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => review('verify')}
                    disabled={selected.provider.verificationStatus === 'verified' || selected.provider.documents.length === 0}
                    className="rounded-lg bg-teal px-5 py-2.5 font-semibold text-white hover:bg-teal-deep disabled:opacity-40"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => review('reject')}
                    disabled={selected.provider.verificationStatus === 'rejected' || reason.trim().length < 5}
                    className="rounded-lg border border-danger px-5 py-2.5 font-semibold text-danger hover:bg-danger/10 disabled:opacity-40"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
