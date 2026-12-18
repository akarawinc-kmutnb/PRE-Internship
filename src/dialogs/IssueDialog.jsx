// Steps 2 and 4: staff check the request / acceptance form and issue the letter, with a live preview.
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useDraft } from '../store/drafts.js';
import { addLog, formatNo, issue, needsHead, nextSeq } from '../lib/domain.js';
import { letter } from '../lib/letters.js';
import { DOC_TITLES } from '../lib/constants.js';
import { today } from '../lib/utils.js';
import { Btn, Field, FileLink, InfoBox, Modal, Paper } from '../components/ui.jsx';

export default function IssueDialog({ kind, id }) {
  const { reqs, comps, cfg, saveReq } = useData();
  const ui = useUi();
  const r = reqs.get(id);
  const isReq = kind === 'request';
  const [v, set] = useDraft('issue', { no: formatNo(cfg, nextSeq(reqs, comps)), date: today(), note: '' });
  if (!r) return null;
  const sendBack = () => {
    if (!v.note.trim()) { ui.toast('กรุณาระบุสิ่งที่ต้องแก้ไขในช่องหมายเหตุ'); document.getElementById('f_note')?.focus(); return; }
    const c = structuredClone(r); c.returnNote = v.note.trim();
    if (isReq) { c.status = 'RETURNED'; addLog(c, 2, ui.actor, 'ส่งกลับแก้ไข: ' + c.returnNote); }
    else { c.status = 'WAIT_ACC'; if (c.files) delete c.files.accept; addLog(c, 4, ui.actor, 'ขอใบตอบรับใหม่: ' + c.returnNote); }
    saveReq(c); ui.close(); ui.toast('ส่งกลับให้นักศึกษาแล้ว');
  };
  const submit = () => {
    const c = structuredClone(r); issue(c, kind, v.no, v.date, v.note, cfg, ui.actor); saveReq(c); ui.close();
    ui.toast(`ออก${DOC_TITLES[kind]} (${v.no}) แล้ว` + (needsHead(cfg) ? ' รอหัวหน้าภาคลงนาม' : ' ส่งให้นักศึกษาเรียบร้อย'));
  };
  return (
    <Modal wide onClose={ui.close} onSubmit={submit}
      title={isReq ? 'ตรวจสอบคำร้องและออกหนังสือขอความอนุเคราะห์' : 'ตรวจสอบใบตอบรับและออกหนังสือส่งตัว'}
      sub={isReq ? 'ขั้นตอนที่ 2: ตรวจข้อมูลบริษัท ระบบสร้างหนังสือราชการให้อัตโนมัติ' : 'ขั้นตอนที่ 4: ยืนยันการตอบรับจากบริษัทและสร้างหนังสือส่งตัว'}
      footer={<><Btn kind="rose" icon="undo-2" onClick={sendBack}>ส่งกลับให้นักศึกษาแก้ไข</Btn><Btn onClick={ui.close}>ยกเลิก</Btn><button className={isReq ? 'b-blue' : 'b-indigo'}>{isReq ? 'อนุมัติและออกหนังสือขอความอนุเคราะห์' : 'ยืนยันใบตอบรับและออกหนังสือส่งตัว'}</button></>}>
      <div className="split">
        <div>
          <InfoBox r={r} />
          {!isReq && <div className="att"><b>ไฟล์ใบตอบรับจากบริษัท</b><br /><FileLink f={r.files?.accept} /><br /><span className="small">ผลการพิจารณา: <b style={{ color: 'var(--emerald)' }}>ยินดีรับเข้าฝึกงาน</b>{r.mentor && ` · พี่เลี้ยง ${r.mentor} ${r.mentorTel || ''}`}</span></div>}
          <div className="grid2"><Field k="no" label="เลขที่หนังสือ" v={v} set={set} /><Field k="date" label="ลงวันที่" type="date" v={v} set={set} /><Field k="note" label="หมายเหตุ / เหตุผลที่ส่งกลับ" type="textarea" full v={v} set={set} /></div>
          <p className="small mut">{needsHead(cfg) ? 'เมื่อกดออกหนังสือ ระบบจะส่งให้หัวหน้าภาควิชาลงนามอิเล็กทรอนิกส์ แล้วส่งให้นักศึกษาอัตโนมัติ' : 'หนังสือจะลงนามอิเล็กทรอนิกส์และส่งให้นักศึกษาทันที'}</p>
        </div>
        <div className="pv"><div className="small mut" style={{ marginBottom: 8 }}>พรีวิวหนังสือ (อัปเดตตามที่กรอก)</div><Paper html={letter(kind, r, cfg, { override: { no: v.no, date: v.date }, signed: false })} /></div>
      </div>
    </Modal>
  );
}
