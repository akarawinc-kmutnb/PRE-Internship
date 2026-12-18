// Logbook, request details, settings and the letter viewer.
import { Fragment, useState } from 'react';
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useDraft } from '../store/drafts.js';
import { advScore, companyGroups, companyOf, logHours, needsHead, stepState } from '../lib/domain.js';
import { letter, visitLetter, wordDoc } from '../lib/letters.js';
import { DOC_TITLES, STEPS } from '../lib/constants.js';
import { blobUrl, companyKey, stamp, thDate, today } from '../lib/utils.js';
import { Badge, Btn, Field, FileLink, Modal, Paper } from '../components/ui.jsx';

/** Save a generated file: claude.ai downloads when available, otherwise a normal browser download (GitHub Pages). */
async function saveFile(downloads, filename, data, type) {
  if (downloads) return downloads.save({ filename, data });
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function LogbookDialog({ id }) {
  const { reqs, saveReq } = useData();
  const ui = useUi();
  const r = reqs.get(id);
  const [v, set] = useDraft('logbook', { date: today(), hours: 8, work: '', learn: '' });
  if (!r) return null;
  const lg = r.log || [];
  const canAdd = ui.role === 'student' && ['INTERN', 'EVAL'].includes(r.status);
  const submit = () => {
    if (!canAdd) return;
    const c = structuredClone(r); c.log = [...lg, { ...v, at: Date.now() }].sort((a, b) => (a.date < b.date ? -1 : 1));
    saveReq(c); set({ work: '', learn: '' }); ui.toast('เพิ่มบันทึกแล้ว');
  };
  return (
    <Modal title="สมุดบันทึกการฝึกงานออนไลน์" sub={`${lg.length} วัน · ${logHours(r)} ชั่วโมง · ใช้แทนเล่มบันทึกกระดาษ`} onClose={ui.close} onSubmit={submit}
      footer={<><Btn onClick={ui.close}>ปิด</Btn>{canAdd && <button className="b-blue">เพิ่มบันทึก</button>}</>}>
      <div className="db">
        {canAdd && <div className="grid2"><Field k="date" label="วันที่" type="date" v={v} set={set} /><Field k="hours" label="จำนวนชั่วโมง" type="number" v={v} set={set} /><Field k="work" label="งานที่ปฏิบัติ" type="textarea" full required v={v} set={set} /><Field k="learn" label="สิ่งที่ได้เรียนรู้ / ปัญหาที่พบ" type="textarea" full v={v} set={set} /></div>}
        {lg.length ? <div className="scroll" style={{ maxHeight: 300, marginTop: 14 }}><table><thead><tr><th>วันที่</th><th>ชม.</th><th>งานที่ปฏิบัติ</th></tr></thead><tbody>{[...lg].reverse().map((l, i) => <tr key={i}><td className="small">{thDate(l.date)}</td><td>{l.hours}</td><td className="small">{l.work}{l.learn && <><br /><span className="mut">{l.learn}</span></>}</td></tr>)}</tbody></table></div> : <p className="mut small">ยังไม่มีบันทึก</p>}
      </div>
    </Modal>
  );
}

export function DetailDialog({ id }) {
  const { reqs, comps, deleteReq } = useData();
  const ui = useUi();
  const [sure, setSure] = useState(false);
  const r = reqs.get(id);
  if (!r) return null;
  const { done, cur } = stepState(r, comps);
  const c = companyOf(r, comps);
  const last = (n) => [...(r.hist || [])].reverse().find((h) => h.step === n);
  const rows = [['รหัสนักศึกษา', r.sid], ['ติดต่อ', [r.phone, r.email].filter(Boolean).join(' · ')], ['บริษัท', r.company], ['ตำแหน่ง', r.position], ['ช่วงฝึกงาน', r.start ? `${thDate(r.start)} – ${thDate(r.end)}` : ''],
    ['พี่เลี้ยง', [r.mentor, r.mentorTel].filter(Boolean).join(' · ')], ['อาจารย์นิเทศก์', c?.advisor], ['นัดนิเทศ', c?.visit ? `${c.visit.mode} ${thDate(c.visit.date)} ${c.visit.time}` : ''],
    ['ผลนิเทศ', r.advEval ? advScore(r) + ' / 40' : ''], ['ผลการฝึกงาน', r.grade ? `${r.grade.total} คะแนน · เกรด ${r.grade.letter}` : '']].filter((x) => x[1]);
  const doc = (k, t, ok) => ok && <Btn small icon="file-text" onClick={() => ui.open('doc', { kind: k, id: r.id })}>{t}</Btn>;
  return (
    <Modal title={r.name} sub={<Badge status={r.status} />} onClose={ui.close}
      footer={<>{ui.role === 'staff' && <><Btn kind="rose" icon="trash-2" onClick={() => (sure ? (deleteReq(r.id), ui.close(), ui.toast('ลบแล้ว')) : setSure(true))}>{sure ? 'กดอีกครั้งเพื่อยืนยันการลบ' : 'ลบคำร้อง'}</Btn><Btn onClick={() => ui.open('request', { id: r.id })}>แก้ไขข้อมูล</Btn></>}<Btn onClick={ui.close}>ปิด</Btn></>}>
      <div className="db">
        <dl className="kv">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
        <h3 style={{ marginTop: 16 }}>เอกสารอิเล็กทรอนิกส์</h3>
        <div className="docs">
          {doc('request', 'หนังสือขอความอนุเคราะห์' + (r.docs?.request && !r.docs.request.signed ? ' (ร่าง)' : ''), r.docs?.request)}
          {doc('form', 'แบบตอบรับ', r.docs?.request?.signed)}
          {doc('referral', 'หนังสือส่งตัว' + (r.docs?.referral && !r.docs.referral.signed ? ' (ร่าง)' : ''), r.docs?.referral)}
          {doc('evalform', 'แบบประเมิน', r.docs?.referral?.signed)}
          {c?.visit && <Btn small icon="file-text" onClick={() => ui.open('doc', { visitKey: companyKey(r.company), back: r.id })}>หนังสือขอนิเทศ</Btn>}
          {(r.log || []).length > 0 && <Btn small icon="notebook-pen" onClick={() => ui.open('logbook', { id: r.id })}>บันทึกการฝึกงาน ({r.log.length})</Btn>}
          {!Object.keys(r.docs || {}).length && <span className="mut small">ยังไม่มีหนังสือ</span>}
        </div>
        <p className="small">ใบตอบรับ: <FileLink f={r.files?.accept} /> · ใบประเมิน: <FileLink f={r.files?.coEval} /></p>
        <h3 style={{ marginTop: 16 }}>ความคืบหน้า 9 ขั้นตอน</h3>
        <ol className="tl">{STEPS.map((s, i) => { const h = last(i + 1); const cls = r.status === 'DONE' || (done[i] && i < cur) ? 'd' : i === cur ? 'c' : done[i] ? 'd' : ''; return (
          <li key={i} className={cls}><span className="n">{i + 1}</span><div>{s[0]}<div className="small mut">{h ? `${stamp(h.at)} · ${h.by}${h.note ? ' · ' + h.note : ''}` : i === cur && r.status !== 'DONE' ? 'รอ ' + s[1] : ''}</div></div></li>); })}</ol>
      </div>
    </Modal>
  );
}

export function SettingsDialog() {
  const { cfg, saveCfg, upload, mode, exportAll, importAll, downloads } = useData();
  const ui = useUi();
  const [v, set] = useDraft('settings', { ...cfg, headSign: needsHead(cfg) });
  const [file, setFile] = useState(null);
  const F = [['uni', 'มหาวิทยาลัย'], ['fac', 'คณะ'], ['dept', 'ภาควิชา'], ['term', 'ภาคการศึกษา เช่น 1/2570'], ['phone', 'โทรศัพท์ภาควิชา'], ['head', 'ชื่อหัวหน้าภาควิชา (ผู้ลงนาม)'], ['addr', 'ที่อยู่ภาควิชา (หัวหนังสือ)', 'textarea', 1], ['headTitle', 'ตำแหน่งผู้ลงนาม'], ['prefix', 'เลขที่หนังสือ ส่วนหน้า เช่น อว 0603.12/'], ['year', 'ปี พ.ศ. ท้ายเลขหนังสือ (ว่าง = ปีปัจจุบัน)']];
  const submit = async () => {
    try { const up = await upload(file, { inline: true }); saveCfg({ ...v, sig: up || cfg.sig || null }); ui.close(); ui.toast('บันทึกการตั้งค่าแล้ว'); } catch (e) { ui.toast(e.message); }
  };
  return (
    <Modal title="ตั้งค่าภาควิชา" onClose={ui.close} onSubmit={submit} footer={<><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-blue">บันทึก</button></>}>
      <div className="db"><div className="grid2">
        {F.map(([k, l, t, full]) => <Field key={k} k={k} label={l} type={t} full={!!full} v={v} set={set} />)}
        <label className="full" style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'var(--ink)' }}><input type="checkbox" style={{ width: 22, height: 22, flex: 'none' }} checked={!!v.headSign} onChange={(e) => set({ headSign: e.target.checked })} />ให้หัวหน้าภาควิชากดลงนามหนังสือขอความอนุเคราะห์และหนังสือส่งตัวก่อนส่งให้นักศึกษา</label>
        <label className="full">รูปลายมือชื่อหัวหน้าภาควิชา (PNG พื้นใส){cfg.sig && <> · ปัจจุบัน <img src={blobUrl(cfg.sig)} alt="ลายมือชื่อ" style={{ height: 36, verticalAlign: 'middle' }} /></>}<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} /></label>
      </div>
      {mode === 'sheets' && <div className="att" style={{ marginTop: 14 }}><b>หมายเหตุเรื่องไฟล์แนบ</b><br /><span className="small mut">ข้อมูลคำร้องและการตั้งค่าจะใช้ร่วมกันผ่าน Google Sheets แต่ใบตอบรับและใบประเมินเก็บในเบราว์เซอร์ที่อัปโหลดเท่านั้น ผู้ใช้อื่นจะเปิดไฟล์เหล่านี้ไม่ได้</span></div>}
      {mode === 'local' && <div className="att" style={{ marginTop: 14 }}><b>สำรองและย้ายข้อมูล</b><br /><span className="small mut">ข้อมูลอยู่ในเบราว์เซอร์นี้เท่านั้น ดาวน์โหลดไฟล์สำรองเก็บไว้ หรือนำไปเปิดในเครื่องอื่น ไฟล์แนบรวมอยู่ในไฟล์สำรองด้วย</span>
        <div className="docs"><Btn small icon="download" onClick={async () => { const txt = await exportAll(); await saveFile(downloads, `internship-backup-${today()}.json`, txt, 'application/json'); }}>ดาวน์โหลดไฟล์สำรอง</Btn>
          <label className="small" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>นำเข้าไฟล์สำรอง<input type="file" accept="application/json,.json" style={{ width: 'auto' }} onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const n = await importAll(await f.text()); ui.toast(`นำเข้าแล้ว ${n} คำร้อง`); ui.close(); } catch (err) { ui.toast(err.message || 'นำเข้าไม่สำเร็จ'); } }} /></label></div></div>}
      </div>
    </Modal>
  );
}

/** A letter: either {kind, id} for a student's letter or {visitKey} for a company's supervision letter. */
export function DocDialog({ kind, id, visitKey, back }) {
  const { reqs, comps, cfg, downloads } = useData();
  const ui = useUi();
  let title, html, file;
  if (visitKey) {
    const g = companyGroups(reqs, comps).find((x) => x.key === visitKey);
    if (!g?.c?.visit) return null;
    title = DOC_TITLES.visit; html = visitLetter(g.c, g.list, cfg); file = { name: `${title}.doc`, body: visitLetter(g.c, g.list, cfg, { abs: true }) };
  } else {
    const r = reqs.get(id);
    if (!r) return null;
    title = DOC_TITLES[kind] + (r.docs?.[kind] && !r.docs[kind].signed ? ' (ร่าง รอลงนาม)' : '');
    html = letter(kind, r, cfg); file = { name: `${DOC_TITLES[kind]}_${r.sid}.doc`, body: letter(kind, r, cfg, { abs: true }) };
  }
  const backTo = back || id;
  const copy = async () => { try { await navigator.clipboard.writeText(document.getElementById('paper').innerText); ui.toast('คัดลอกแล้ว'); } catch { ui.toast('คัดลอกไม่ได้ ลองเลือกข้อความเอง'); } };
  const save = async () => { try { await saveFile(downloads, file.name, wordDoc(title, file.body), 'application/msword'); } catch (e) { if (e?.code !== 'declined' && e?.name !== 'AbortError') ui.toast('ดาวน์โหลดไม่สำเร็จ'); } };
  return (
    <Modal wide title={title} onClose={ui.close}
      footer={<>{backTo && ui.role !== 'advisor' ? <Btn onClick={() => ui.open('detail', { id: backTo })}>กลับ</Btn> : <Btn onClick={ui.close}>ปิด</Btn>}<Btn icon="copy" onClick={copy}>คัดลอกข้อความ</Btn>{(downloads || !window.claude) && <Btn kind="blue" icon="download" onClick={save}>ดาวน์โหลดไฟล์ Word</Btn>}</>}>
      <div className="db" style={{ background: 'var(--soft)' }}><Paper id="paper" html={html} /><p className="small mut">ส่งไฟล์ให้บริษัททางอีเมลได้ทันทีโดยไม่ต้องพิมพ์ ถ้าต้องการ PDF ให้เปิดไฟล์ Word แล้วบันทึกเป็น PDF</p></div>
    </Modal>
  );
}
