export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const thDate = (s) => {
  if (!s) return '…………';
  const [y, m, d] = String(s).split('-').map(Number);
  if (!y || !m) return String(s);
  return new Date(y, m - 1, d).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const stamp = (t) => (t ? new Date(t).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : '');

/** URL of an attachment: a data: URL (small images kept inline), or a claude.ai asset. Local IndexedDB files have no URL (see useFileUrl). */
export const blobUrl = (f) => (f?.dataUrl ? f.dataUrl : f && f.id && !String(f.id).startsWith('local-') ? '/_blob/' + encodeURIComponent(f.id) : '');

/** Stable id for a company, from its name (same hash as the single-file version, so saved data still matches). */
export const companyKey = (name) => {
  const s = String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
  let h = 5381;
  for (const ch of s) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return 'c' + h.toString(36);
};

export const newId = () => 'R' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const gradeOf = (t) => (t >= 80 ? 'A' : t >= 75 ? 'B+' : t >= 70 ? 'B' : t >= 65 ? 'C+' : t >= 60 ? 'C' : t >= 55 ? 'D+' : t >= 50 ? 'D' : 'F');

export const parseSeq = (no) => {
  const m = String(no).match(/(\d+)\s*\/\s*\d{4}\s*$/) || String(no).match(/(\d+)\D*$/);
  return m ? +m[1] : 0;
};
