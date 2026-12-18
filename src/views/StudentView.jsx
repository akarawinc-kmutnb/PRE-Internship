// Student: submit a request, follow the 9 steps, download letters, upload forms, keep the logbook.
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { STEPS } from '../lib/constants.js';
import { companyOf, stepState } from '../lib/domain.js';
import { thDate } from '../lib/utils.js';
import { Badge, Btn, Empty, FlowSteps, StepBar } from '../components/ui.jsx';

function StudentCard({ r }) {
  const { comps } = useData();
  const { open } = useUi();
  const { done, cur } = stepState(r, comps);
  const c = companyOf(r, comps);
  const id = r.id;
  let info = null, act = null;
  switch (r.status) {
    case 'RETURNED':
      info = <div className="small" style={{ color: 'var(--rose)' }}>ภาควิชาส่งกลับให้แก้ไข: {r.returnNote}</div>;
      act = <Btn small kind="blue" icon="pencil" onClick={() => open('request', { id })}>แก้ไขและยื่นใหม่</Btn>; break;
    case 'REQ': case 'REQ_SIGN':
      info = <div className="small mut">ภาควิชากำลังออกหนังสือขอความอนุเคราะห์</div>;
      act = <Btn small onClick={() => open('request', { id })}>แก้ไขคำร้อง</Btn>; break;
    case 'WAIT_ACC':
      info = <div className="small">ดาวน์โหลดหนังสือและแบบตอบรับส่งให้บริษัททางอีเมล เมื่อได้แบบตอบรับที่ลงนามแล้วให้อัปโหลดกลับมา{r.returnNote && <><br /><span style={{ color: 'var(--rose)' }}>หมายเหตุ: {r.returnNote}</span></>}</div>;
      act = <><Btn small icon="download" onClick={() => open('doc', { kind: 'request', id })}>หนังสือขอความอนุเคราะห์</Btn><Btn small icon="download" onClick={() => open('doc', { kind: 'form', id })}>แบบตอบรับ</Btn><Btn small kind="blue" icon="upload-cloud" onClick={() => open('acceptance', { id })}>อัปโหลดใบตอบรับ</Btn></>; break;
    case 'ACC': case 'DISP_SIGN':
      info = <div className="small mut">ภาควิชากำลังออกหนังสือส่งตัว</div>; break;
    case 'INTERN':
      info = <div className="small">อาจารย์นิเทศก์: {c?.advisor || 'รอการเลือก'}{c?.visit && ` · นิเทศ ${thDate(c.visit.date)} ${c.visit.time} (${c.visit.mode})`}<br />บันทึกการฝึกงาน {(r.log || []).length} วัน</div>;
      act = <><Btn small icon="download" onClick={() => open('doc', { kind: 'referral', id })}>หนังสือส่งตัว</Btn><Btn small icon="download" onClick={() => open('doc', { kind: 'evalform', id })}>แบบประเมิน</Btn><Btn small icon="notebook-pen" onClick={() => open('logbook', { id })}>บันทึกการฝึกงาน</Btn><Btn small kind="emerald" icon="upload-cloud" onClick={() => open('companyEval', { id })}>ส่งใบประเมินจากบริษัท</Btn></>; break;
    case 'EVAL': info = <div className="small mut">ส่งใบประเมินแล้ว รอภาควิชาสรุปเกรด</div>; break;
    case 'DONE': info = <div className="small">ผลการฝึกงาน: <b>{r.grade?.total} คะแนน · เกรด {r.grade?.letter}</b></div>; break;
  }
  return (
    <div className="card">
      <div className="row" style={{ alignItems: 'flex-start' }}><div><h3>{r.company}</h3><div className="mut small">{r.position}</div></div><Badge status={r.status} /></div>
      <StepBar done={done} cur={cur} />
      <div className="small mut">{r.status === 'DONE' ? 'ครบ 9 ขั้นตอน' : `ขั้นที่ ${cur + 1}: ${STEPS[cur][0]}`}</div>
      {info}
      <div className="act">{act}<Btn small onClick={() => open('detail', { id })}>รายละเอียด</Btn></div>
    </div>
  );
}

export default function StudentView() {
  const { reqs } = useData();
  const ui = useUi();
  const mine = ui.sid ? [...reqs.values()].filter((r) => r.sid === ui.sid).sort((a, b) => (b.created || 0) - (a.created || 0)) : [];
  return (
    <>
      <div className="row">
        <div><h2>คำร้องขอฝึกงานของฉัน</h2><p className="mut small" style={{ margin: '2px 0 0' }}>ใส่รหัสนักศึกษาเพื่อติดตามสถานะ ดาวน์โหลดหนังสือ และอัปโหลดเอกสาร</p></div>
        <div className="filters"><input value={ui.sid} onChange={(e) => ui.setSid(e.target.value.trim())} placeholder="รหัสนักศึกษา" aria-label="รหัสนักศึกษา" style={{ width: 190, flex: '0 1 auto' }} /><Btn kind="blue" icon="file-plus" onClick={() => ui.open('request')}>ยื่นคำร้องขอฝึกงาน</Btn></div>
      </div>
      {mine.length ? <div className="cards">{mine.map((r) => <StudentCard key={r.id} r={r} />)}</div> : <Empty>{ui.sid ? 'ยังไม่มีคำร้องของรหัสนี้ กด "ยื่นคำร้องขอฝึกงาน" เพื่อเริ่ม' : 'ใส่รหัสนักศึกษา หรือกด "ยื่นคำร้องขอฝึกงาน"'}</Empty>}
      <FlowSteps />
    </>
  );
}
