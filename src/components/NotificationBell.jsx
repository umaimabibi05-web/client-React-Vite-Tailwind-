import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

export default function NotificationBell() {
  const { items, unread, connected, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const openItem = (n) => {
    if (!n.read) markRead(n._id);
    setOpen(false);
    if (n.booking) navigate(`/bookings/${n.booking}`);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
        className="relative rounded-lg border border-line bg-white p-2.5 hover:border-teal"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 01-3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-danger px-1 text-xs font-bold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <button aria-label="Close notifications" className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-[min(22rem,calc(100vw-2.5rem))] rounded-xl border border-line bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="font-semibold">Notifications</p>
              <button onClick={markAllRead} disabled={unread === 0} className="text-sm font-semibold text-teal underline disabled:no-underline disabled:opacity-40">
                Mark all as read
              </button>
            </div>

            <ul className="max-h-96 overflow-y-auto">
              {items.length === 0 && <li className="px-4 py-6 text-center text-ink/60">Nothing yet.</li>}
              {items.map((n) => (
                <li key={n._id} className="border-b border-line last:border-0">
                  <button onClick={() => openItem(n)} className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-mist ${n.read ? '' : 'bg-teal/5'}`}>
                    <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-teal'}`} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block font-semibold">{n.title}</span>
                      <span className="block text-sm text-ink/80">{n.message}</span>
                      <span className="mt-0.5 block text-xs text-ink/50">{new Date(n.createdAt).toLocaleString()}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <p className="border-t border-line px-4 py-2 text-xs text-ink/60">
              <span className={`mr-1.5 inline-block size-2 rounded-full ${connected ? 'bg-teal' : 'bg-line'}`} aria-hidden="true" />
              {connected ? 'Live updates on' : 'Offline: reconnecting…'}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
