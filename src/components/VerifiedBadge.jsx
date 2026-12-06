// Small "Verified" badge shown to customers next to a provider's name
export default function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-semibold text-teal-deep">
      <svg viewBox="0 0 20 20" className="size-3.5" fill="currentColor" aria-hidden="true">
        <path d="M10 1.5l2.4 1.6 2.9-.1 1.2 2.6 2.4 1.6-.6 2.8.6 2.8-2.4 1.6-1.2 2.6-2.9-.1L10 18.5l-2.4-1.6-2.9.1-1.2-2.6L1.1 12.8l.6-2.8-.6-2.8 2.4-1.6 1.2-2.6 2.9.1L10 1.5zm-1.1 11.6l4.4-4.4-1-1-3.4 3.4-1.6-1.6-1 1 2.6 2.6z" />
      </svg>
      Verified
    </span>
  );
}
