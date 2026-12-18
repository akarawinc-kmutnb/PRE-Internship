// Step 9: staff check the company's evaluation and confirm the grade (advisor 40 + company 60).
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useDraft } from '../store/drafts.js';
import { addLog, advScore, finalGrade, logHours } from '../lib/domain.js';
import { gradeOf, today } from '../lib/utils.js';
import { Btn, Field, FileLink, InfoBox, Modal } from '../components/ui.jsx';

export default function GradeDialog({ id }) {
  const { reqs, saveReq } = useData();
  const ui = useUi();
  const r = reqs.get(id);
  const [v, set] = useDraft('grade', { co: r?.grade?.co ?? '' });
  if (!r) return null;
  const a = advScore(r);
  const co = Math.min(60, Math.max(0, +v.co || 0));
  const submit = () => {
    if (a === null) return;
    const c = structuredClone(r); c.grade = finalGrade(r, v.co, ui.actor); c.status = 'DONE'; c.closed = today();
    addLog(c, 9, ui.actor, `สรุปเกรด ${c.grade.total} คะแนน (${c.grade.letter})`); saveReq(c); ui.close(); ui.toast(`บันทึกเกรดของ ${r.name} เสร็จสมบูรณ์`);
  };
  const back = () => { const c = structuredClone(r); c.status = 'INTERN'; if (c.files) delete c.files.coEval; addLog(c, 9, ui.actor, 'ขอใบประเมินใหม่'); saveReq(c); ui.close(); ui.toast('ส่งกลับให้นักศึกษาแล้ว'); };
  return (
    <Modal wide title="ตรวจสอบใบประเมินจากบริษัทและสรุปเกรด" sub="ขั้นตอนที่ 9: ยืนยันผลการฝึกงาน" onClose={ui.close} onSubmit={submit}
      footer={<><Btn kind="rose" icon="undo-2" onClick={back}>ขอใบประเมินใหม่</Btn><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-emerald" disabled={a === null}>ยืนยันผลประเมินและส่งเกรด</button></>}>
      <div className="split">
        <div>
          <InfoBox r={r} />
          <div className="att"><b>ใบประเมินจากบริษัท</b><br /><FileLink f={r.files?.coEval} />{r.coNote && <><br /><span className="small">ความเห็นพี่เลี้ยง: {r.coNote}</span></>}</div>
          <Field k="co" label="คะแนนจากบริษัทตามใบประเมิน (เต็ม 60)" type="number" max={60} required v={v} set={set} />
        </div>
        <div className="pv">
          <h3>สรุปคะแนน</h3>
          <div className="tot"><div>อาจารย์นิเทศก์<b>{a ?? '–'} / 40</b></div><div>สถานประกอบการ<b>{v.co !== '' ? co : '–'} / 60</b></div><div className="g">รวม<b>{a !== null && v.co !== '' ? `${a + co} (${gradeOf(a + co)})` : '–'}</b></div></div>
          {a === null ? <p className="small" style={{ color: 'var(--rose)' }}>อาจารย์นิเทศก์ยังไม่ได้ประเมิน (ขั้นตอนที่ 8) จึงยังสรุปเกรดไม่ได้</p> : <p className="small mut">ความเห็นอาจารย์ {r.advEval.by}: {r.advEval.comment || '-'}</p>}
          <p className="small mut">เกณฑ์: A ≥ 80, B+ ≥ 75, B ≥ 70, C+ ≥ 65, C ≥ 60, D+ ≥ 55, D ≥ 50</p>
          <p className="small mut">บันทึกการฝึกงาน {(r.log || []).length} วัน · {logHours(r)} ชั่วโมง</p>
        </div>
      </div>
    </Modal>
  );
}
