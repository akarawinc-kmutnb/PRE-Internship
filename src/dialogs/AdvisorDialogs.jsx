// Step 7 (schedule a visit + supervision letter) and step 8 (evaluate each student, 5 items x 1–5 -> 40 points).
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useDraft } from '../store/drafts.js';
import { addLog, advScore, companyGroups, formatNo, nextSeq } from '../lib/domain.js';
import { visitLetter } from '../lib/letters.js';
import { EVAL_QUESTIONS } from '../lib/constants.js';
import { parseSeq, thDate, today } from '../lib/utils.js';
import { Btn, Field, Modal, Paper } from '../components/ui.jsx';

export function ScheduleDialog({ companyKey }) {
  const { reqs, comps, cfg, saveReq, saveComp } = useData();
  const ui = useUi();
  const g = companyGroups(reqs, comps).find((x) => x.key === companyKey);
  const c = g?.c || {}, vis = c.visit || {};
  const [v, set] = useDraft('schedule', { date: vis.date || '', time: vis.time || '09:30 - 11:30 น.', mode: vis.mode || 'ออนไซต์', where: vis.where || '', no: c.doc?.no || formatNo(cfg, nextSeq(reqs, comps)), ddate: c.doc?.date || today() });
  if (!g) return null;
  const preview = { visit: { date: v.date, time: v.time, mode: v.mode, where: v.where }, doc: { no: v.no, date: v.ddate } };
  const submit = () => {
    for (const r of g.list) { const y = structuredClone(r); addLog(y, 7, ui.actor, `${c.visit ? 'แก้ไขนัด' : 'นัด'}นิเทศ${v.mode} ${thDate(v.date)} · หนังสือขอนิเทศเลขที่ ${v.no}`); saveReq(y); }
    saveComp({ ...c, visit: preview.visit, doc: { ...preview.doc, seq: parseSeq(v.no), signed: v.ddate } });
    ui.close(); ui.toast(`บันทึกวันนิเทศและออกหนังสือขอเข้านิเทศสำหรับ ${g.name} แล้ว`);
  };
  return (
    <Modal wide title="นัดหมายวันนิเทศและออกหนังสือขอเข้านิเทศ" sub={'ขั้นตอนที่ 7: ' + g.name} onClose={ui.close} onSubmit={submit}
      footer={<><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-blue">บันทึกนัดหมายและออกหนังสือ</button></>}>
      <div className="split">
        <div>
          <div className="grid2">
            <Field k="date" label="วันที่นิเทศ" type="date" required v={v} set={set} /><Field k="time" label="ช่วงเวลา" v={v} set={set} />
            <div className="full"><span className="small mut">รูปแบบการนิเทศ</span><div className="radio">{['ออนไซต์', 'ออนไลน์'].map((m) => <label key={m}><input type="radio" name="mode" checked={v.mode === m} onChange={() => set({ mode: m })} />{m}</label>)}</div></div>
            <Field k="where" label="สถานที่ หรือ ลิงก์ประชุมออนไลน์" full v={v} set={set} />
            <Field k="no" label="เลขที่หนังสือ" v={v} set={set} /><Field k="ddate" label="ลงวันที่" type="date" v={v} set={set} />
          </div>
          <div className="info" style={{ marginTop: 14 }}><span className="mut small">นักศึกษาที่จะนิเทศ</span>{g.list.map((r) => <span key={r.id}>• <b>{r.name}</b> ({r.sid}) {r.position}</span>)}</div>
        </div>
        <div className="pv"><div className="small mut" style={{ marginBottom: 8 }}>พรีวิวหนังสือขอเข้านิเทศ</div><Paper html={visitLetter(c, g.list, cfg, preview)} /></div>
      </div>
    </Modal>
  );
}

export function AdvisorEvalDialog({ companyKey, sid }) {
  const { reqs, comps, saveReq } = useData();
  const ui = useUi();
  const g = companyGroups(reqs, comps).find((x) => x.key === companyKey);
  const r = g && (g.list.find((x) => x.id === sid) || g.list.find((x) => !x.advEval) || g.list[0]);
  const [v, set] = useDraft('advisorEval:' + (r?.id || ''), { scores: r?.advEval?.scores || [0, 0, 0, 0, 0], comment: r?.advEval?.comment || '' });
  if (!r) return null;
  const sum = v.scores.reduce((a, b) => a + b, 0);
  const setScore = (i, n) => set((old) => ({ scores: old.scores.map((x, j) => (j === i ? n : x)) }));
  const submit = () => {
    if (v.scores.some((x) => !x)) return ui.toast('กรุณาให้คะแนนให้ครบ 5 ข้อ');
    const c = structuredClone(r); c.advEval = { scores: v.scores, comment: v.comment.trim(), by: ui.name, date: today() };
    addLog(c, 8, ui.actor, `อาจารย์ประเมินการนิเทศ ${advScore(c)}/40`); saveReq(c); ui.toast(`บันทึกผลการประเมินของ ${r.name} แล้ว`);
    const next = g.list.find((x) => x.id !== r.id && !x.advEval);
    next ? ui.open('advisorEval', { companyKey, sid: next.id }) : ui.close();
  };
  return (
    <Modal title="แบบประเมินการนิเทศงาน" sub={`ขั้นตอนที่ 8: ${g.name} · 1 = ควรปรับปรุง, 5 = ดีมาก`} onClose={ui.close} onSubmit={submit}
      footer={<><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-emerald">บันทึกผลการประเมิน</button></>}>
      <div className="db">
        <div className="tabs" style={{ marginBottom: 12 }}>{g.list.map((x) => <Btn small key={x.id} aria-pressed={x.id === r.id} onClick={() => ui.open('advisorEval', { companyKey, sid: x.id })}>{x.name}{x.advEval ? ' ✓' : ''}</Btn>)}</div>
        <p className="small" style={{ marginTop: 0 }}><b>{r.name}</b> ({r.sid}) · {r.position}</p>
        {EVAL_QUESTIONS.map((q, i) => <div className="q" key={i}><p>{i + 1}. {q}</p><div className="sc">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-pressed={v.scores[i] === n} onClick={() => setScore(i, n)}>{n}</button>)}</div></div>)}
        <div className="tot"><div>คะแนนดิบ<b>{sum} / 25</b></div><div className="g">คิดเป็น<b>{Math.round((sum / 25) * 40)} / 40</b></div><div>ตอบแล้ว<b>{v.scores.filter(Boolean).length} / 5</b></div></div>
        <Field k="comment" label="ความเห็นของอาจารย์และข้อเสนอแนะจากบริษัท" type="textarea" v={v} set={set} />
      </div>
    </Modal>
  );
}
