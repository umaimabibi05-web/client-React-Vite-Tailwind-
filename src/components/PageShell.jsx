import { useNavigate } from 'react-router-dom';
import TopBar from './TopBar';

// Shared layout for logged-in pages: top bar, a Back button, then the page title
export default function PageShell({ title, children, wide }) {
  const navigate = useNavigate();

  // Go to the previous screen; if this page was opened directly (no history), go home
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  return (
    <div className="min-h-screen">
      <TopBar />
      <main className={`mx-auto px-5 pt-6 pb-16 ${wide ? 'max-w-5xl' : 'max-w-3xl'}`}>
        <button
          onClick={goBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white py-1.5 pr-3.5 pl-2.5 text-sm font-semibold hover:border-teal print:hidden"
        >
          <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 4l-6 6 6 6" />
          </svg>
          Back
        </button>
        <h1 className="mt-5 font-display text-3xl font-bold">{title}</h1>
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
