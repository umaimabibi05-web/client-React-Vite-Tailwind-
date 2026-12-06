import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import Field, { inputClass } from '../components/Field';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ email, password }) => {
    setServerError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not reach the server');
    }
  };

  return (
    <AuthShell title="Log in" subtitle="Welcome back. Pick up where you left off.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Field label="Email" error={errors.email?.message}>
          <input
            type="email"
            autoComplete="email"
            className={inputClass}
            {...register('email', { required: 'Enter your email' })}
          />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <input
            type="password"
            autoComplete="current-password"
            className={inputClass}
            {...register('password', { required: 'Enter your password' })}
          />
        </Field>

        {serverError && (
          <p role="alert" className="rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
            {serverError}
          </p>
        )}

        <button
          disabled={isSubmitting}
          className="w-full rounded-lg bg-teal px-4 py-3 font-semibold text-white hover:bg-teal-deep disabled:opacity-60"
        >
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-sm">
        New to Sahulat?{' '}
        <Link to="/register" className="font-semibold text-teal underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
