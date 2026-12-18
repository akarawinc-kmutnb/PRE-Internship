// Step 1: a student submits (or edits / resubmits) an internship request.
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useDraft } from '../store/drafts.js';
import { addLog } from '../lib/domain.js';
import { newId, today } from '../lib/utils.js';
import { Btn, Field, Modal } from '../components/ui.jsx';

const FIELDS = [['name', 'ชื่อ-นามสกุล', 'text', 0, 1], ['sid', 'รหัสนักศึกษา', 'text', 0, 1], ['year', 'ชั้นปี'], ['major', 'สาขาวิชา'], ['phone', 'โทรศัพท์'], ['email', 'อีเมล', 'email'],
  ['company', 'ชื่อบริษัท/หน่วยงานที่ติดต่อไว้', 'text', 1, 1], ['caddr', 'ที่อยู่บริษัท', 'textarea', 1], ['contact', 'ผู้รับหนังสือ (ชื่อ/ตำแหน่ง)'], ['ctel', 'โทรศัพท์/อีเมลบริษัท'],
  ['position', 'ตำแหน่ง/ลักษณะงานที่ฝึก'], ['cdate', 'วันที่ติดต่อบริษัท', 'date'], ['start', 'เริ่มฝึกงาน', 'date'], ['end', 'สิ้นสุดฝึกงาน', 'date'], ['reason', 'หมายเหตุถึงภาควิชา', 'textarea', 1]];

export default function RequestDialog({ id }) {
  const { reqs, saveReq } = useData();
  const ui = useUi();
  const existing = id ? reqs.get(id) : null;
  const init = existing ? Object.fromEntries(FIELDS.map(([k]) => [k, existing[k] ?? ''])) : { sid: ui.role === 'student' ? ui.sid : '', cdate: today() };
  const [v, set] = useDraft('request', init);
  const submit = () => {
    if (!existing) {
      const n = { id: newId(), ...v, status: 'REQ', docs: {}, files: {}, log: [], created: Date.now(), hist: [] };
      addLog(n, 1, ui.actor, 'ยื่นคำร้อง · ' + v.company);
      if (ui.role === 'student') ui.setSid(String(v.sid).trim());
      saveReq(n); ui.toast('ยื่นคำร้องแล้ว รอเจ้าหน้าที่ตรวจ');
    } else {
      const o = { ...structuredClone(existing), ...v };
      if (o.status === 'RETURNED') { o.status = 'REQ'; o.returnNote = ''; addLog(o, 1, ui.actor, 'แก้ไขและยื่นคำร้องใหม่'); }
      saveReq(o); ui.toast('บันทึกแล้ว');
    }
    ui.close();
  };
  return (
    <Modal title={existing ? 'แก้ไขคำร้อง' : 'ยื่นคำร้องขอฝึกงาน'} sub="ขั้นตอนที่ 1: กรอกครั้งเดียว ข้อมูลจะถูกใช้ในหนังสือทุกฉบับโดยอัตโนมัติ" onClose={ui.close} onSubmit={submit}
      footer={<><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-blue">{!existing || existing.status === 'RETURNED' ? 'ยื่นคำร้อง' : 'บันทึก'}</button></>}>
      <div className="db"><div className="grid2">{FIELDS.map(([k, label, type, full, req]) => <Field key={k} k={k} label={label} type={type} full={!!full} required={!!req} v={v} set={set} />)}</div></div>
    </Modal>
  );
}
