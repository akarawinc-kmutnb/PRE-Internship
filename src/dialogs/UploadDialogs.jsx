// Step 3 (acceptance form) and step 9 (company evaluation): uploads by the student, or by staff on their behalf.
import { useState } from 'react';
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useDraft } from '../store/drafts.js';
import { addLog } from '../lib/domain.js';
import { today } from '../lib/utils.js';
import { Btn, Field, FileField, Modal } from '../components/ui.jsx';

export function AcceptanceDialog({ id }) {
  const { reqs, saveReq, upload, canUpload } = useData();
  const ui = useUi();
  const r = reqs.get(id);
  const [v, set] = useDraft('acceptance', { res: 'ตอบรับ', start: r?.start || '', end: r?.end || '', mentor: r?.mentor || '', mentorTel: r?.mentorTel || '' });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!r) return null;
  const submit = async () => {
    const c = structuredClone(r);
    if (v.res === 'ปฏิเสธ') {
      Object.assign(c, { status: 'RETURNED', returnNote: 'บริษัทปฏิเสธ กรุณาแก้ไขข้อมูลบริษัทใหม่', declined: (c.declined || 0) + 1, docs: {} });
      addLog(c, 3, ui.actor, 'บริษัทปฏิเสธ'); saveReq(c); ui.close(); ui.toast('บันทึกแล้ว แก้ไขข้อมูลบริษัทใหม่เพื่อยื่นอีกครั้ง'); return;
    }
    if (!file) return ui.toast('กรุณาแนบไฟล์ใบตอบรับ');
    setBusy(true);
    try {
      const up = await upload(file);
      Object.assign(c, { start: v.start, end: v.end, mentor: v.mentor, mentorTel: v.mentorTel, acceptDate: today(), status: 'ACC', returnNote: '' });
      c.files = { ...(c.files || {}), accept: up };
      addLog(c, 3, ui.actor, 'อัปโหลดใบตอบรับ'); saveReq(c); ui.close(); ui.toast('ส่งใบตอบรับแล้ว รอภาควิชาออกหนังสือส่งตัว');
    } catch (e) { ui.toast(e.message || 'อัปโหลดไม่สำเร็จ'); setBusy(false); }
  };
  return (
    <Modal title="อัปโหลดใบตอบรับจากบริษัท" sub={'ขั้นตอนที่ 3: ' + r.company} onClose={ui.close} onSubmit={submit}
      footer={<><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-blue" disabled={busy}>ส่งใบตอบรับ</button></>}>
      <div className="db">
        {r.returnNote && <p className="small" style={{ color: 'var(--rose)', marginTop: 0 }}>หมายเหตุจากภาควิชา: {r.returnNote}</p>}
        <div className="grid2">
          <Field k="res" label="ผลการพิจารณาของบริษัท" options={['ตอบรับ', 'ปฏิเสธ']} v={v} set={set} />
          <FileField label="ไฟล์ใบตอบรับที่บริษัทลงนาม (PDF หรือรูปภาพ)" onFile={setFile} canUpload={canUpload} />
          <Field k="start" label="เริ่มฝึกงาน" type="date" v={v} set={set} /><Field k="end" label="สิ้นสุดฝึกงาน" type="date" v={v} set={set} />
          <Field k="mentor" label="ชื่อพนักงานพี่เลี้ยง" v={v} set={set} /><Field k="mentorTel" label="โทรศัพท์/อีเมลพี่เลี้ยง" v={v} set={set} />
        </div>
      </div>
    </Modal>
  );
}

export function CompanyEvalDialog({ id }) {
  const { reqs, saveReq, upload, canUpload } = useData();
  const ui = useUi();
  const r = reqs.get(id);
  const [v, set] = useDraft('companyEval', { cnote: '' });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!r) return null;
  const submit = async () => {
    if (!file) return ui.toast('กรุณาแนบไฟล์ใบประเมิน');
    setBusy(true);
    try {
      const up = await upload(file);
      const c = structuredClone(r); c.files = { ...(c.files || {}), coEval: up }; c.coNote = v.cnote; c.status = 'EVAL';
      addLog(c, 9, ui.actor, 'ส่งใบประเมินจากบริษัท'); saveReq(c); ui.close(); ui.toast('ส่งใบประเมินแล้ว');
    } catch (e) { ui.toast(e.message || 'อัปโหลดไม่สำเร็จ'); setBusy(false); }
  };
  return (
    <Modal title="ส่งใบประเมินจากบริษัท" sub={'ขั้นตอนที่ 9: ' + r.company} onClose={ui.close} onSubmit={submit}
      footer={<><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-emerald" disabled={busy}>ส่งใบประเมิน</button></>}>
      <div className="db">
        <div className="grid2"><FileField label="ไฟล์ใบประเมินที่บริษัทลงนาม (PDF หรือรูปภาพ)" onFile={setFile} canUpload={canUpload} /><Field k="cnote" label="ความเห็นจากพี่เลี้ยง (ถ้ามี)" type="textarea" full v={v} set={set} /></div>
        {!(r.log || []).length && <p className="small" style={{ color: 'var(--amber)' }}>ยังไม่มีบันทึกการฝึกงานออนไลน์ แนะนำให้บันทึกก่อนส่ง</p>}
      </div>
    </Modal>
  );
}
