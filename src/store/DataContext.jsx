// Shared data: Google Sheets or the artifact database when available, otherwise localStorage.
// Collections: requests/<id>, companies/<companyKey>, config/main (same layout as the single-file version).
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CONFIG } from '../lib/constants.js';
import { allLocalFiles, dataUrlToBlob, fileToDataUrl, putLocalFile, putLocalFileAs } from '../lib/localFiles.js';

const DataCtx = createContext(null);
export const useData = () => useContext(DataCtx);
const LOCAL_KEY = 'intern.data3';
const SHEETS_API_URL = import.meta.env.VITE_GOOGLE_SHEETS_API_URL?.trim();

async function sheetsRequest(token, payload) {
  const response = await fetch(SHEETS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, token }),
  });
  if (!response.ok) throw new Error(`Google Sheets ตอบกลับ HTTP ${response.status}`);
  const result = await response.json();
  if (!result.ok) throw new Error(result.error || 'Google Sheets ทำรายการไม่สำเร็จ');
  return result.data;
}

function readLocal() {
  try {
    const d = JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}');
    return { reqs: new Map(Object.entries(d.reqs || {})), comps: new Map(Object.entries(d.comps || {})), cfg: { ...DEFAULT_CONFIG, ...(d.cfg || {}) } };
  } catch { return { reqs: new Map(), comps: new Map(), cfg: { ...DEFAULT_CONFIG } }; }
}

export function DataProvider({ children, onError, authToken }) {
  const [reqs, setReqs] = useState(() => new Map());
  const [comps, setComps] = useState(() => new Map());
  const [cfg, setCfg] = useState({ ...DEFAULT_CONFIG });
  const [mode, setMode] = useState('wait'); // wait | db | sheets | local | sheets-auth | sheets-error
  const [assets, setAssets] = useState(null);
  const [downloads, setDownloads] = useState(null);
  const db = useRef(null);
  const latest = useRef({ reqs, comps, cfg });
  latest.current = { reqs, comps, cfg };

  useEffect(() => {
    if (SHEETS_API_URL) {
      if (!authToken) {
        setMode('sheets-auth');
        return;
      }
      let cancelled = false;
      setMode('wait');
      sheetsRequest(authToken, { action: 'snapshot' }).then((data) => {
        if (cancelled) return;
        setReqs(new Map((data.requests || []).map((r) => [r.id, r])));
        setComps(new Map((data.companies || []).map((c) => [c.id, c])));
        setCfg({ ...DEFAULT_CONFIG, ...(data.config || {}) });
        setMode('sheets');
      }).catch((e) => {
        if (cancelled) return;
        setMode('sheets-error');
        onError?.('เชื่อมต่อ Google Sheets ไม่สำเร็จ: ' + (e.message || e));
      });
      return () => { cancelled = true; };
    }

    const goLocal = () => { const l = readLocal(); setReqs(l.reqs); setComps(l.comps); setCfg(l.cfg); setMode('local'); };
    const use = window.claude?.use;
    if (!use) { goLocal(); return; }
    const timer = setTimeout(() => setMode((m) => { if (m === 'wait') goLocal(); return m === 'wait' ? 'local' : m; }), 10000);
    const unsub = [];
    use('db').then((d) => {
      if (!d) { clearTimeout(timer); setMode((m) => { if (m === 'wait') goLocal(); return m === 'wait' ? 'local' : m; }); return; }
      db.current = d;
      try {
        unsub.push(d.collection('requests').onSnapshot((s) => { clearTimeout(timer); setMode('db'); setReqs(new Map(s.docs.map((x) => [x.id, { ...x.data(), id: x.id }]))); }));
        unsub.push(d.collection('companies').onSnapshot((s) => setComps(new Map(s.docs.map((x) => [x.id, { ...x.data(), id: x.id }])))));
        unsub.push(d.doc('config/main').onSnapshot((s) => { if (s.exists) setCfg({ ...DEFAULT_CONFIG, ...s.data() }); }));
      } catch { onError?.('อ่านข้อมูลไม่ได้'); }
    }).catch(() => {});
    use('assets').then(setAssets).catch(() => {});
    use('downloads').then(setDownloads).catch(() => {});
    return () => { clearTimeout(timer); unsub.forEach((u) => typeof u === 'function' && u()); };
  }, [authToken, onError]);

  const api = useMemo(() => {
    const saveLocal = (next) => {
      const s = { ...latest.current, ...next };
      try { localStorage.setItem(LOCAL_KEY, JSON.stringify({ reqs: Object.fromEntries(s.reqs), comps: Object.fromEntries(s.comps), cfg: s.cfg })); } catch {}
    };
    const put = async (col, setter, key, o) => {
      o.updated = Date.now();
      const map = new Map(latest.current[key]); map.set(o.id, o);
      latest.current[key] = map; setter(map);
      if (SHEETS_API_URL) { try { await sheetsRequest(authToken, { action: 'save', collection: col, id: o.id, data: o }); } catch (e) { onError?.('บันทึกไม่สำเร็จ: ' + (e.message || e)); } }
      else if (db.current) { try { await db.current.doc(`${col}/${o.id}`).set(o); } catch (e) { onError?.('บันทึกไม่สำเร็จ: ' + (e.message || e)); } }
      else saveLocal({ [key]: map });
    };
    return {
      saveReq: (r) => put('requests', setReqs, 'reqs', r),
      saveComp: (c) => put('companies', setComps, 'comps', c),
      async deleteReq(id) {
        const map = new Map(latest.current.reqs); map.delete(id); latest.current.reqs = map; setReqs(map);
        if (SHEETS_API_URL) { try { await sheetsRequest(authToken, { action: 'delete', collection: 'requests', id }); } catch (e) { onError?.('ลบไม่สำเร็จ: ' + (e.message || e)); } }
        else if (db.current) { try { await db.current.doc('requests/' + id).delete(); } catch { onError?.('ลบไม่สำเร็จ'); } } else saveLocal({ reqs: map });
      },
      async saveCfg(c) {
        const next = { ...DEFAULT_CONFIG, ...c }; latest.current.cfg = next; setCfg(next);
        if (SHEETS_API_URL) { try { await sheetsRequest(authToken, { action: 'saveConfig', data: next }); } catch (e) { onError?.('บันทึกการตั้งค่าไม่สำเร็จ: ' + (e.message || e)); } }
        else if (db.current) { try { await db.current.doc('config/main').set(next); } catch { onError?.('บันทึกการตั้งค่าไม่สำเร็จ'); } } else saveLocal({ cfg: next });
      },
    };
  }, [authToken, onError]);

  /** Store an attachment: claude.ai assets when available; otherwise this browser (IndexedDB), or inline for small images (inline: true). */
  const upload = async (file, { inline } = {}) => {
    if (!file) return null;
    if (assets) {
      const r = await assets.upload(file);
      return { id: r.id, name: file.name, type: r.contentType || file.type, size: r.sizeBytes || file.size };
    }
    if (!['local', 'sheets'].includes(mode)) throw new Error('อัปโหลดไฟล์ไม่ได้ในตอนนี้ (ไม่มีสิทธิ์หรือระบบไม่พร้อม)');
    if (inline) return { dataUrl: await fileToDataUrl(file), name: file.name, type: file.type, size: file.size };
    return { id: await putLocalFile(file), name: file.name, type: file.type, size: file.size };
  };

  /** Backup of everything in local mode, attachments included, as one JSON text. */
  const exportAll = async () => {
    const files = {};
    try { for (const [k, b] of Object.entries(await allLocalFiles())) files[k] = await fileToDataUrl(b); } catch {}
    const s = latest.current;
    return JSON.stringify({ app: 'internship-system', version: 1, exported: new Date().toISOString(), reqs: Object.fromEntries(s.reqs), comps: Object.fromEntries(s.comps), cfg: s.cfg, files });
  };
  const importAll = async (text) => {
    const d = JSON.parse(text);
    if (d.app !== 'internship-system') throw new Error('ไฟล์นี้ไม่ใช่ไฟล์สำรองของระบบ');
    for (const [k, u] of Object.entries(d.files || {})) await putLocalFileAs(k, await dataUrlToBlob(u));
    const reqsN = new Map(Object.entries(d.reqs || {})), compsN = new Map(Object.entries(d.comps || {})), cfgN = { ...DEFAULT_CONFIG, ...(d.cfg || {}) };
    latest.current = { reqs: reqsN, comps: compsN, cfg: cfgN }; setReqs(reqsN); setComps(compsN); setCfg(cfgN);
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify({ reqs: d.reqs || {}, comps: d.comps || {}, cfg: cfgN })); } catch {}
    return reqsN.size;
  };

  const value = { reqs, comps, cfg, mode, canUpload: !!assets || ['local', 'sheets'].includes(mode), downloads, upload, exportAll, importAll, ...api };
  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}
