// Works for provider verification statuses AND booking statuses
const STYLES = {
  pending: 'bg-marigold/25 text-ink',
  verified: 'bg-teal/10 text-teal-deep',
  rejected: 'bg-danger/10 text-danger',
  requested: 'bg-marigold/25 text-ink',
  accepted: 'bg-teal/10 text-teal-deep',
  'on the way': 'bg-teal/15 text-teal-deep',
  'in progress': 'bg-teal/20 text-teal-deep',
  completed: 'bg-teal text-white',
  cancelled: 'bg-danger/10 text-danger',
};

export default function StatusPill({ status }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        STYLES[String(status).toLowerCase()] || STYLES.pending
      }`}
    >
      {status}
    </span>
  );
}
