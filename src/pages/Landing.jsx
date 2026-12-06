import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ServiceArt from '../components/ServiceArt';
import { Logo } from '../components/TopBar';

const CATEGORY_ORDER = ['Home Services', 'Health', 'Education', 'Bills & Top-ups'];
const EXAMPLE_STEPS = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

const STEPS = [
  ['Choose a verified provider', 'Pick a service and see only providers whose documents an admin has checked.'],
  ['Book a time', 'Say where and when. The provider gets a live alert the moment you send it.'],
  ['Track and pay', 'Watch the status change live, then pay from your Sahulat Wallet and keep the receipt.'],
];

// Public front page: what Sahulat is, what you can book, how it works
export default function Landing() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data.services)).catch(() => {});
  }, []);

  const grouped = CATEGORY_ORDER.map((category) => [category, services.filter((s) => s.category === category)]).filter(
    ([, list]) => list.length
  );

  return (
    <div className="bg-mist">
      {/* ---------- hero ---------- */}
      <section
        className="relative overflow-hidden bg-teal-deep bg-cover bg-bottom text-white"
        style={{ backgroundImage: "url('/hero-bg.svg')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/5 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-5 pb-40 sm:pb-56">
          <header className="flex items-center justify-between py-5">
            <Logo light />
            <nav className="flex items-center gap-2">
              <Link to="/login" className="rounded-lg px-4 py-2 font-semibold hover:bg-white/10">
                Log in
              </Link>
              <Link to="/register" className="rounded-lg bg-marigold px-4 py-2 font-semibold text-ink hover:brightness-95">
                Create account
              </Link>
            </nav>
          </header>

          <div className="mt-12 grid items-center gap-10 lg:mt-20 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h1 className="max-w-xl font-display text-5xl leading-[1.05] font-bold sm:text-6xl">
                Everyday services of Karachi, in one app.
              </h1>
              <p className="mt-5 max-w-lg text-lg text-white/85">
                Book a plumber, a doctor's visit or a tutor. Follow the booking live, pay from your wallet, and keep the
                receipt.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register" className="rounded-lg bg-marigold px-6 py-3 font-semibold text-ink hover:brightness-95">
                  Book a service
                </Link>
                <Link to="/register" className="rounded-lg border border-white/50 px-6 py-3 font-semibold hover:bg-white/10">
                  Offer your services
                </Link>
              </div>
            </div>

            {/* an example of what a customer sees, clearly labelled as an example */}
            <div className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
              <p className="text-sm text-white/70">Example booking</p>
              <p className="mt-1 font-display text-2xl font-bold">SH-2026-0001</p>
              <ol className="mt-5 space-y-3">
                {EXAMPLE_STEPS.map((step, i) => {
                  const done = i <= 2;
                  return (
                    <li key={step} className="flex items-center gap-3">
                      <span className={`grid size-6 place-items-center rounded-full text-xs font-bold ${done ? 'bg-marigold text-ink' : 'bg-white/20 text-white/70'}`}>
                        {done ? '✓' : ''}
                      </span>
                      <span className={done ? 'font-semibold' : 'text-white/60'}>{step}</span>
                      {i === 2 && <span className="ml-auto rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">Now</span>}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- services ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl font-bold">What you can book</h2>
        <p className="mt-2 max-w-xl text-ink/70">Prices are a range. The provider confirms the final quote before starting.</p>

        {grouped.map(([category, list]) => (
          <div key={category} className="mt-10">
            <h3 className="font-display text-xl font-bold">{category}</h3>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s) => (
                <li key={s.serviceId}>
                  <Link to="/login" className="group block overflow-hidden rounded-xl border border-line bg-white hover:border-teal">
                    <ServiceArt serviceId={s.serviceId} className="h-32" />
                    <div className="p-4">
                      <p className="font-semibold">{s.name}</p>
                      <p className="mt-0.5 text-sm text-ink/60">
                        PKR {s.minPricePkr.toLocaleString()} to {s.maxPricePkr.toLocaleString()}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {services.length === 0 && <p className="mt-8 text-ink/60">Loading services…</p>}
      </section>

      {/* ---------- how it works: a real sequence, so it is numbered ---------- */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-display text-3xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-teal font-display font-bold text-white">{i + 1}</span>
                <div>
                  <h3 className="font-display text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-ink/70">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- for providers ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-teal-deep p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="font-display text-2xl font-bold">Do you offer a service?</h2>
            <p className="mt-1 max-w-lg text-white/80">
              Create a provider account, upload your documents and get verified. Verified providers get a badge and new-job alerts.
            </p>
          </div>
          <Link to="/register" className="rounded-lg bg-marigold px-6 py-3 font-semibold whitespace-nowrap text-ink hover:brightness-95">
            Apply as a provider
          </Link>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-ink/60">
        Sahulat · FemHack 2026
      </footer>
    </div>
  );
}
