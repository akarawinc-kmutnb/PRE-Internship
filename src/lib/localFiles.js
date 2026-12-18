// Attachments outside claude.ai (e.g. GitHub Pages): files are kept in this browser's IndexedDB.
const DB = 'intern-files', STORE = 'files';
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(STORE, mode); const q = fn(t.objectStore(STORE)); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }); };

export async function putLocalFile(file) {
  const id = 'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await tx('readwrite', (s) => s.put(file, id));
  return id;
}
export const getLocalFile = (id) => tx('readonly', (s) => s.get(id));
export const allLocalFiles = async () => { const keys = await tx('readonly', (s) => s.getAllKeys()); const out = {}; for (const k of keys) out[k] = await getLocalFile(k); return out; };
export const putLocalFileAs = (id, blob) => tx('readwrite', (s) => s.put(blob, id));

export const isLocalFile = (f) => !!f?.id && String(f.id).startsWith('local-');

export const fileToDataUrl = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
export const dataUrlToBlob = async (u) => (await fetch(u)).blob();
