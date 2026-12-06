import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import Field, { inputClass } from '../components/Field';
import PageShell from '../components/PageShell';
import ServiceArt from '../components/ServiceArt';
import VerifiedBadge from '../components/VerifiedBadge';
import { useAuth } from '../context/AuthContext';

// datetime-local wants "YYYY-MM-DDTHH:mm" in the user's own time zone
const toLocalInput = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function BookProvider() {
  const { providerId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    Promise.all([api.get('/providers'), api.get('/services')])
      .then(([p, s]) => {
        const found = p.data.providers.find((x) => x.id === providerId);
        setProvider(found || null);
        setService(found ? s.data.services.find((x) => x.serviceId === found.serviceId) : null);
      })
      .finally(() => setLoading(false));
  }, [providerId]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const res = await api.post('/bookings', {
        providerId,
        area: values.area,
        address: values.address,
        notes: values.notes,
        scheduledAt: new Date(values.scheduledAt).toISOString(), // send an exact moment, not a local string
      });
      navigate(`/bookings/${res.data.booking._id}`);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not create the booking');
    }
  };

  if (loading) return <PageShell title="Book a service"><p>Loading…</p></PageShell>;
  if (!provider) {
    return (
      <PageShell title="Book a service">
        <p className="rounded-xl border border-line bg-white p-5">
          This provider is not available. <Link to="/providers" className="font-semibold text-teal underline">Back to providers</Link>
        </p>
      </PageShell>
    );
  }

  const defaultArea = provider.areasServed?.includes(user.area) ? user.area : provider.areasServed?.[0] || '';

  return (
    <PageShell title="Book a service">
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <ServiceArt serviceId={provider.serviceId} className="h-32" />
        <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-display text-xl font-bold">{provider.name}</h2>
          {provider.verified && <VerifiedBadge />}
        </div>
        <p className="mt-1 text-ink/70">
          {service?.name} {service && `· from PKR ${service.minPricePkr.toLocaleString()}`}
        </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5 rounded-xl border border-line bg-white p-5" noValidate>
        <Field label="Area" error={errors.area?.message}>
          <select className={inputClass} defaultValue={defaultArea} {...register('area', { required: 'Choose an area' })}>
            {provider.areasServed?.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </Field>

        <Field label="Full address" error={errors.address?.message}>
          <input
            className={inputClass}
            placeholder="House / flat number, street, landmark"
            {...register('address', { required: 'Enter your address', minLength: { value: 5, message: 'Address is too short' } })}
          />
        </Field>

        <Field label="Date and time" error={errors.scheduledAt?.message}>
          <input
            type="datetime-local"
            min={toLocalInput(new Date())}
            className={inputClass}
            {...register('scheduledAt', {
              required: 'Choose a date and time',
              validate: (v) => new Date(v).getTime() > Date.now() || 'Choose a time in the future',
            })}
          />
        </Field>

        <Field label="Notes for the provider (optional)" error={errors.notes?.message}>
          <textarea rows={3} maxLength={300} className={inputClass} {...register('notes', { maxLength: { value: 300, message: 'Max 300 characters' } })} />
        </Field>

        {serverError && (
          <p role="alert" className="rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{serverError}</p>
        )}

        <button disabled={isSubmitting} className="rounded-lg bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-deep disabled:opacity-60">
          {isSubmitting ? 'Booking…' : 'Request booking'}
        </button>
      </form>
    </PageShell>
  );
}
