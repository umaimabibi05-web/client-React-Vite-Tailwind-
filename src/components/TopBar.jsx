import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

// What each role can open from the top bar (the server still checks every request)
const NAV = {
  customer: [['/providers', 'Find providers'], ['/bookings', 'My bookings'], ['/wallet', 'Wallet']],
  provider: [['/bookings', 'My jobs'], ['/provider/verification', 'Verification']],
  admin: [['/admin', 'Dashboard'], ['/bookings', 'Bookings'], ['/admin/providers', 'Providers']],
};

export function Logo({ light = false }) {
  return (
    <span className={`flex items-center gap-2 font-display text-xl font-bold ${light ? 'text-white' : 'text-teal-deep'}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#0e7c7b" />
        <path d="M9 21c2 2 4 3 7 3 3.5 0 6-1.6 6-4.2 0-2.4-2-3.4-5.4-4.2-2-.5-2.8-1-2.8-1.9 0-1 1-1.7 2.5-1.7 1.4 0 2.6.5 3.7 1.5l1.7-2.3C20.8 9.9 18.8 9 16.4 9 13.2 9 11 10.7 11 13.2c0 2.4 1.9 3.4 5 4.1 2.2.5 3.2 1 3.2 2 0 1-1.1 1.8-2.9 1.8-1.7 0-3.3-.8-4.7-2.1L9 21z" fill="#fff" />
        <circle cx="24.5" cy="8" r="2.4" fill="#f2b134" />
      </svg>
      Sahulat
    </span>
  );
}

// Sticky top bar for every logged-in page
export default function TopBar() {
  const { user, logout } = useAuth();
  const links = NAV[user.role] || [];
  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
      isActive ? 'bg-teal/10 text-teal-deep' : 'text-ink/70 hover:bg-mist hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-3">
        <Link to="/" aria-label="Sahulat home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={linkClass}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-right text-sm leading-tight md:block">
            <span className="block font-semibold">{user.name}</span>
            <span className="block text-xs text-ink/60 capitalize">{user.role}</span>
          </span>
          <NotificationBell />
          <button onClick={logout} className="rounded-lg border border-line bg-white px-3.5 py-2 text-sm font-semibold hover:border-teal">
            Log out
          </button>
        </div>
      </div>
      {/* phones: the links sit in a scrollable row under the bar */}
      <nav aria-label="Main (mobile)" className="flex gap-1 overflow-x-auto border-t border-line px-4 py-2 sm:hidden">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end className={linkClass}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
