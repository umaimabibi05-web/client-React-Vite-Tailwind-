import api from './axios';

export const DOC_TYPE_LABELS = {
  cnic: 'CNIC',
  certificate: 'Certificate',
  experience_letter: 'Experience letter',
  other: 'Other',
};

// Documents are private, so a plain <a href> would not send our login token.
// We download the file with Axios (token attached) and open it from memory.
export async function openDocument(userId, docId) {
  const tab = window.open('', '_blank'); // open first so the popup blocker allows it
  try {
    const res = await api.get(`/providers/${userId}/documents/${docId}/file`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    if (tab) tab.location.href = url;
    else window.location.href = url;
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch {
    tab?.close();
    alert('Could not open this document.');
  }
}

export const formatSize = (bytes) =>
  bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
