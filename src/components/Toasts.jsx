import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

// Small pop-ups for notifications that arrive while the page is open
export default function Toasts() {
  const { toasts, dismissToast, markRead } = useNotifications();
  const navigate = useNavigate();

  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-30 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3 print:hidden">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto rounded-xl border-l-4 border-marigold bg-white p-4 shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{t.title}</p>
              <p className="text-sm text-ink/80">{t.message}</p>
            </div>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="text-ink/50 hover:text-ink">✕</button>
          </div>
          {t.bookingId && (
            <button
              onClick={() => { markRead(t.id); dismissToast(t.id); navigate(`/bookings/${t.bookingId}`); }}
              className="mt-2 text-sm font-semibold text-teal underline"
            >
              Open booking
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
