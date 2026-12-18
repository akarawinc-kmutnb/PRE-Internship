// Small shared building blocks.
import { useEffect, useRef, useState } from 'react';
import { getLocalFile, isLocalFile } from '../lib/localFiles.js';
import Icon from './Icon.jsx';
import { STATUS, STEPS } from '../lib/constants.js';
import { blobUrl, thDate } from '../lib/utils.js';

export const Badge = ({ status }) => <span className={`badge bg-${STATUS[status][1]}`}>{STATUS[status][0]}</span>;

export function Btn({ icon, kind, small, children, ...p }) {
  return <button type="button" className={[kind && 'b-' + kind, small && 'sm'].filter(Boolean).join(' ')} {...p}>{icon && <Icon name={icon} />}{children}</button>;
}

/** Native <dialog>, opened modally while mounted. */
export function Modal({ title, sub, wide, onClose, children, footer, onSubmit }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); const c = () => onClose(); d.addEventListener('close', c); return () => d.removeEventListener('close', c); }, []);
  const body = <>{children}{footer && <div className="fa">{footer}</div>}</>;
  return (
    <dialog ref={ref} className={wide ? '' : 'narrow'} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="dh"><div><h2 style={{ fontSize: 19 }}>{title}</h2>{sub && <p>{sub}</p>}</div><button type="button" aria-label="ปิด" onClick={() => ref.current.close()}><Icon name="x" /></button></div>
      {onSubmit ? <form onSubmit={(e) => { e.preventDefault(); onSubmit(e); }}>{body}</form> : body}
    </dialog>
  );
}

/** Controlled field bound to a draft object. */
export function Field({ k, label, v, set, type = 'text', full, required, options, max }) {
  const id = 'f_' + k;
  const onChange = (e) => set({ [k]: type === 'checkbox' ? e.target.checked : e.target.value });
  let input;
  if (options) input = <select id={id} value={v[k] ?? ''} onChange={onChange}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
  else if (type === 'textarea') input = <textarea id={id} value={v[k] ?? ''} onChange={onChange} required={required} />;
  else input = <input id={id} type={type} value={v[k] ?? ''} onChange={onChange} required={required} max={max} min={max ? 0 : undefined} />;
  return <label className={full ? 'full' : ''} htmlFor={id}>{label}{input}</label>;
}

export function FileField({ label, onFile, canUpload }) {
  return <label className="full">{label}<input type="file" accept="application/pdf,image/*" onChange={(e) => onFile(e.target.files?.[0] || null)} />
    {!canUpload && <span className="small" style={{ color: 'var(--rose)' }}>บัญชีนี้ยังอัปโหลดไฟล์ไม่ได้ ให้เจ้าหน้าที่แนบแทน หรือขอสิทธิ์ผู้ร่วมใช้งาน</span>}</label>;
}

/** URL for an attachment; files kept in this browser (GitHub Pages mode) get an object URL. */
export function useFileUrl(f) {
  const [url, setUrl] = useState(() => (isLocalFile(f) ? '' : blobUrl(f)));
  useEffect(() => {
    if (!isLocalFile(f)) { setUrl(blobUrl(f)); return; }
    let u = '', live = true;
    getLocalFile(f.id).then((b) => { if (live && b) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => {});
    return () => { live = false; if (u) URL.revokeObjectURL(u); };
  }, [f?.id, f?.dataUrl]);
  return url;
}

export function FileLink({ f }) {
  const url = useFileUrl(f);
  if (!f) return <span className="mut">ยังไม่มีไฟล์</span>;
  return url ? <a href={url} target="_blank" rel="noopener" download={isLocalFile(f) ? f.name : undefined}>{f.name || 'ไฟล์แนบ'}</a> : <span className="mut">{f.name} (ไม่พบไฟล์ในเบราว์เซอร์นี้)</span>;
}

/** A letter, rendered from an HTML string whose data values are already escaped (see lib/letters.js). */
export const Paper = ({ html, id }) => <div className="paper" id={id} dangerouslySetInnerHTML={{ __html: html }} />;

export function InfoBox({ r }) {
  return (
    <div className="info">
      <span className="mut small">ข้อมูลนักศึกษา</span><b>{r.name} ({r.sid})</b>
      <span>{[r.year && 'ชั้นปี ' + r.year, r.major, r.phone, r.email].filter(Boolean).join(' · ')}</span>
      <span className="mut small" style={{ marginTop: 6 }}>สถานประกอบการ</span><b>{r.company}</b>
      <span>{r.position}{r.start ? ` · ${thDate(r.start)} – ${thDate(r.end)}` : ''}</span>
      <span>ผู้รับหนังสือ: {r.contact || '-'} {r.ctel}</span>
      {r.caddr && <span className="small">{r.caddr}</span>}
      {r.reason && <span className="small">หมายเหตุจากนักศึกษา: {r.reason}</span>}
    </div>
  );
}

export const StepBar = ({ done, cur }) => <div className="steps" title={`ขั้นที่ ${cur + 1}/9`}>{done.map((d, i) => <i key={i} className={d ? 'd' : i === cur ? 'c' : ''} />)}</div>;

export function FlowSteps() {
  return (
    <details className="wf panel"><summary><Icon name="git-branch" />&nbsp;กระบวนการ 9 ขั้นตอน (ลดจาก 16 ขั้นตอนเดิม ไม่ต้องใช้กระดาษ)</summary>
      <ol className="flow">{STEPS.map((s, i) => <li key={i}><span className="n">{i + 1}</span><div>{s[0]}<small>{s[1]} · {s[2]}</small></div></li>)}</ol>
    </details>
  );
}

export function KpiCard({ label, color, sub, icon, count, active, onClick }) {
  return <button type="button" className={`kpi c-${color}`} aria-pressed={active} onClick={onClick}><span className="top">{label}<span className="ic"><Icon name={icon} /></span></span><b>{count}</b><span className="s">{sub}</span></button>;
}

export const Empty = ({ children }) => <div className="panel empty">{children}</div>;
