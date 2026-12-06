import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import Field, { inputClass } from '../components/Field';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

// Karachi areas used in the Sahulat Data Pack
const AREAS = [
  'Clifton', 'DHA', 'Gulshan-e-Iqbal', 'Gulistan-e-Jauhar', 'North Nazimabad',
  'Nazimabad', 'PECHS', 'Saddar', 'Malir', 'Korangi',
];

export default function Register() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [services, setServices] = useState([]);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { role: 'customer' } });

  const role = watch('role');

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data.services)).catch(() => {});
  }, []);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await signUp(values);
      navigate('/');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes a minute. Choose how you will use Sahulat.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <fieldset className="grid grid-cols-3 gap-2">
          <legend className="mb-1.5 text-sm font-semibold">I am a</legend>
          {[
            ['customer', 'Customer'],
            ['provider', 'Provider'],
            ['admin', 'Admin'],
          ].map(([value, label]) => (
            <label
              key={value}
              className="cursor-pointer rounded-lg border border-line bg-white py-2.5 text-center font-medium has-[:checked]:border-teal has-[:checked]:bg-teal has-[:checked]:text-white has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-marigold"
            >
              <input type="radio" value={value} className="sr-only" {...register('role')} />
              {label}
            </label>
          ))}
        </fieldset>

        <Field label="Full name" error={errors.name?.message}>
          <input
            className={inputClass}
            autoComplete="name"
            {...register('name', { required: 'Enter your name', minLength: { value: 2, message: 'Name is too short' } })}
          />
        </Field>

        <Field label="Email" error={errors.email?.message}>
          <input
            type="email"
            autoComplete="email"
            className={inputClass}
            {...register('email', {
              required: 'Enter your email',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
            })}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Phone" error={errors.phone?.message}>
            <input type="tel" autoComplete="tel" placeholder="0300-1234567" className={inputClass} {...register('phone')} />
          </Field>
          <Field label="Area" error={errors.area?.message}>
            <select className={inputClass} {...register('area', { required: 'Choose your area' })}>
              <option value="">Select area</option>
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Password" error={errors.password?.message}>
          <input
            type="password"
            autoComplete="new-password"
            className={inputClass}
            {...register('password', {
              required: 'Create a password',
              minLength: { value: 8, message: 'Use at least 8 characters' },
            })}
          />
        </Field>

        {role === 'provider' && (
          <Field label="Service you provide" error={errors.serviceId?.message}>
            <select className={inputClass} {...register('serviceId', { required: 'Choose your service' })}>
              <option value="">Select service</option>
              {services.map((s) => (
                <option key={s.serviceId} value={s.serviceId}>{s.name}</option>
              ))}
            </select>
          </Field>
        )}

        {role === 'admin' && (
          <Field label="Admin invite code" error={errors.inviteCode?.message}>
            <input
              className={inputClass}
              {...register('inviteCode', { required: 'Admins need an invite code' })}
            />
          </Field>
        )}

        {serverError && (
          <p role="alert" className="rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
            {serverError}
          </p>
        )}

        <button
          disabled={isSubmitting}
          className="w-full rounded-lg bg-teal px-4 py-3 font-semibold text-white hover:bg-teal-deep disabled:opacity-60"
        >
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-teal underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
