import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { DOC_TYPE_LABELS, formatSize, openDocument } from '../api/documents';
import Field, { inputClass } from '../components/Field';
import PageShell from '../components/PageShell';
import StatusPill from '../components/StatusPill';
import { useAuth } from '../context/AuthContext';

const MAX_MB = 5;

export default function ProviderApplication() {
  const { user } = useAuth();
  const [provider, setProvider] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { docType: 'cnic' } });

  useEffect(() => {
    api.get('/providers/me').then((res) => setProvider(res.data.provider));
  }, []);

  const onSubmit = async ({ docType, files }) => {
    setMessage({ type: '', text: '' });
    const body = new FormData();
    body.append('docType', docType); // text field first, then the files
    Array.from(files).forEach((f) => body.append('documents', f));
    try {
      const res = await api.post('/providers/me/documents', body);
      setProvider(res.data.provider);
      setMessage({ type: 'ok', text: 'Documents sent. An admin will review them soon.' });
      reset({ docType });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Upload failed' });
    }
  };

  const remove = async (docId) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      const res = await api.delete(`/providers/me/documents/${docId}`);
      setProvider(res.data.provider);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not delete' });
    }
  };

  if (!provider) return <PageShell title="My verification"><p>Loading…</p></PageShell>;

  const { verificationStatus: status, documents, rejectionReason } = provider.provider;
  const verified = status === 'verified';

  return (
    <PageShell title="My verification">
      <div className="rounded-xl border border-line bg-white p-5">
        <div className="flex items-center justify-between">
          <p className="font-semibold">Application status</p>
          <StatusPill status={status} />
        </div>
        {status === 'pending' && documents.length === 0 && (
          <p className="mt-2 text-ink/70">Upload your CNIC and any certificate so an admin can verify you.</p>
        )}
        {status === 'pending' && documents.length > 0 && (
          <p className="mt-2 text-ink/70">Your documents are waiting for admin review.</p>
        )}
        {verified && <p className="mt-2 text-ink/70">You are verified. Customers can see the Verified badge on your profile.</p>}
        {status === 'rejected' && (
          <p role="alert" className="mt-3 rounded-lg bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
            <strong>Rejected:</strong> {rejectionReason}. Fix the problem and upload your documents again.
          </p>
        )}
      </div>

      <section className="mt-6 rounded-xl border border-line bg-white p-5">
        <h2 className="font-display text-xl font-bold">Your documents</h2>
        {documents.length === 0 ? (
          <p className="mt-2 text-ink/70">No documents yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {documents.map((d) => (
              <li key={d._id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{d.originalName}</p>
                  <p className="text-sm text-ink/60">
                    {DOC_TYPE_LABELS[d.docType]} · {formatSize(d.size)} · {new Date(d.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => openDocument(user._id || user.id, d._id)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-teal">
                    View
                  </button>
                  {!verified && (
                    <button onClick={() => remove(d._id)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-danger hover:border-danger">
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {!verified && (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5 rounded-xl border border-line bg-white p-5" noValidate>
          <h2 className="font-display text-xl font-bold">Upload documents</h2>
          <Field label="Document type" error={errors.docType?.message}>
            <select className={inputClass} {...register('docType', { required: 'Choose a type' })}>
              {Object.entries(DOC_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label={`Files (PDF, JPG or PNG, up to ${MAX_MB} MB each, max 5)`} error={errors.files?.message}>
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className={inputClass}
              {...register('files', {
                validate: (list) => {
                  if (!list || list.length === 0) return 'Choose at least one file';
                  if (list.length > 5) return 'Choose at most 5 files';
                  if (Array.from(list).some((f) => f.size > MAX_MB * 1024 * 1024)) return `Each file must be ${MAX_MB} MB or smaller`;
                  return true;
                },
              })}
            />
          </Field>

          {message.text && (
            <p role="alert" className={`rounded-lg px-3.5 py-2.5 text-sm ${message.type === 'ok' ? 'bg-teal/10 text-teal-deep' : 'bg-danger/10 text-danger'}`}>
              {message.text}
            </p>
          )}

          <button disabled={isSubmitting} className="rounded-lg bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-deep disabled:opacity-60">
            {isSubmitting ? 'Uploading…' : 'Submit for review'}
          </button>
        </form>
      )}

      <p className="mt-6 text-sm"><Link to="/" className="font-semibold text-teal underline">Back to dashboard</Link></p>
    </PageShell>
  );
}
