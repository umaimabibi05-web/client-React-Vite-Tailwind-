import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import PageShell from '../components/PageShell';
import ServiceArt from '../components/ServiceArt';
import VerifiedBadge from '../components/VerifiedBadge';
import { useAuth } from '../context/AuthContext';

// Customers browse VERIFIED providers only (the server filters, not this page)
export default function Providers() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data.services));
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/providers', { params: { serviceId: serviceId || undefined } })
      .then((res) => setProviders(res.data.providers))
      .finally(() => setLoading(false));
  }, [serviceId]);

  const nameOf = (id) => services.find((s) => s.serviceId === id)?.name || id;

  return (
    <PageShell title="Find a provider" wide>
      <select
        value={serviceId}
        onChange={(e) => setServiceId(e.target.value)}
        aria-label="Filter by service"
        className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 outline-none focus:border-teal sm:max-w-xs"
      >
        <option value="">All services</option>
        {services.map((s) => (
          <option key={s.serviceId} value={s.serviceId}>{s.name}</option>
        ))}
      </select>

      {loading ? (
        <p className="mt-6">Loading…</p>
      ) : providers.length === 0 ? (
        <p className="mt-6 rounded-xl border border-line bg-white p-5 text-ink/70">No verified providers for this service yet.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {providers.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-xl border border-line bg-white">
              {/* picture follows the provider's service (AC Repair, Plumber, Dental ...) */}
              <ServiceArt serviceId={p.serviceId} className="h-36" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-lg font-bold">{p.name}</h2>
                  {p.verified && <VerifiedBadge />}
                </div>
                <p className="mt-1 font-semibold text-teal-deep">{nameOf(p.serviceId)}</p>
                <p className="mt-2 text-sm text-ink/60">
                  {p.areasServed?.join(', ')}
                  {p.yearsExperience != null && ` · ${p.yearsExperience} yrs`}
                  {p.ratingAvg != null && ` · ★ ${p.ratingAvg}`}
                </p>
                {user.role === 'customer' && (
                  <Link to={`/book/${p.id}`} className="mt-4 inline-block rounded-lg bg-teal px-4 py-2 font-semibold text-white hover:bg-teal-deep">
                    Book now
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
