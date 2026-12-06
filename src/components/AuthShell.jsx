import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Link } from 'react-router-dom';
import { Logo } from './TopBar';

const STEPS = ['Requested', 'Accepted', 'On the way', 'In progress', 'Completed'];

// Left panel: a booking moving through the real Sahulat statuses (one animation, runs once)
function Tracker() {
  const root = useRef(null);

  useEffect(() => {
    const dots = root.current.querySelectorAll('[data-dot]');
    const labels = root.current.querySelectorAll('[data-label]');
    const bars = root.current.querySelectorAll('[data-bar]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set(dots, { backgroundColor: '#f2b134', scale: 1 });
        gsap.set(labels, { opacity: 1, x: 0 });
        gsap.set(bars, { scaleY: 1 });
        return;
      }
      const tl = gsap.timeline({ delay: 0.4 });
      STEPS.forEach((_, i) => {
        if (i > 0) tl.to(bars[i - 1], { scaleY: 1, duration: 0.45, ease: 'power2.inOut' });
        tl.to(dots[i], { backgroundColor: '#f2b134', scale: 1.25, duration: 0.25 }, '<0.3')
          .to(dots[i], { scale: 1, duration: 0.2 })
          .to(labels[i], { opacity: 1, x: 0, duration: 0.3 }, '<');
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <ol ref={root} className="mt-10 space-y-0">
      {STEPS.map((step, i) => (
        <li key={step} className="flex gap-4">
          <div className="flex flex-col items-center">
            <span data-dot className="block size-4 rounded-full bg-white/25" />
            {i < STEPS.length - 1 && (
              <span className="block h-9 w-0.5 bg-white/15">
                <span data-bar className="block h-full w-full origin-top scale-y-0 bg-marigold" />
              </span>
            )}
          </div>
          <span data-label className="-mt-1 translate-x-2 text-lg font-medium opacity-30">
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function AuthShell({ title, subtitle, children }) {
  return (
    // The skyline picture fills the whole screen; the form sits on a white card above it
    <div
      className="relative min-h-screen bg-teal-deep bg-cover bg-bottom text-white"
      style={{ backgroundImage: "url('/hero-bg.svg')" }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/10" />
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-8 lg:grid-cols-[1fr_28rem]">
        <aside className="hidden lg:block">
          <Link to="/" className="inline-block">
            <Logo light />
          </Link>
          <h2 className="mt-8 max-w-sm font-display text-5xl leading-tight font-bold">Book it. Track it. Done.</h2>
          <p className="mt-3 max-w-sm text-lg text-white/85">
            Plumbers, doctors, tutors and bills in one place. Follow a booking from request to completion.
          </p>
          <Tracker />
        </aside>

        <main className="mx-auto w-full max-w-md rounded-2xl bg-white p-7 text-ink shadow-2xl shadow-black/30 sm:p-9">
          <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-deep hover:underline">
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 4l-6 6 6 6" />
            </svg>
            Back to home
          </Link>
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="mt-2 mb-7 text-ink/70">{subtitle}</p>
          {children}
        </main>
      </div>
    </div>
  );
}
