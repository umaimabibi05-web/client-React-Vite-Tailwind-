// Small label + input + error wrapper used by both forms
export const inputClass =
  'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-base outline-none focus:border-teal';

export default function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-danger">{error}</span>}
    </label>
  );
}
