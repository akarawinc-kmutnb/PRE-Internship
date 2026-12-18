// Steps 2 and 4: the head of department reads the draft and signs it, or sends it back.
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useDraft } from '../store/drafts.js';
import { addLog, sign } from '../lib/domain.js';
import { letter } from '../lib/letters.js';
import { DOC_TITLES } from '../lib/constants.js';
import { Btn, Field, FileLink, InfoBox, Modal, Paper } from '../components/ui.jsx';

export default function HeadSignDialog({ id }) {
  const { reqs, cfg, saveReq } = useData();
  const ui = useUi();
  const [v, set] = useDraft('headSign', { note: '' });
  const r = reqs.get(id);
  if (!r) return null;
  const kind = r.status === 'REQ_SIGN' ? 'request' : 'referral';
  const step = kind === 'request' ? 2 : 4;
  const submit = () => { const c = structuredClone(r); sign(c, kind, cfg, ui.actor); addLog(c, step, ui.actor, 'หัวหน้าภาคลงนามแล้ว ส่งให้นักศึกษา' + (v.note ? ' · ' + v.note : '')); saveReq(c); ui.close(); ui.toast('ลงนามแล้ว ส่งให้นักศึกษาเรียบร้อย'); };
  const back = () => { const c = structuredClone(r); c.status = kind === 'request' ? 'REQ' : 'ACC'; delete c.docs[kind]; addLog(c, step, ui.actor, 'หัวหน้าภาคส่งกลับ: ' + (v.note || '')); saveReq(c); ui.close(); ui.toast('ส่งกลับเจ้าหน้าที่แล้ว'); };
  return (
    <Modal wide title={'ลงนามอิเล็กทรอนิกส์: ' + DOC_TITLES[kind]} sub={`${r.name} · ${r.company}`} onClose={ui.close} onSubmit={submit}
      footer={<><Btn kind="rose" icon="undo-2" onClick={back}>ส่งกลับเจ้าหน้าที่</Btn><Btn onClick={ui.close}>ยกเลิก</Btn><button className="b-violet">ลงนาม</button></>}>
      <div className="split">
        <div><InfoBox r={r} />{kind === 'referral' && <div className="att"><b>ใบตอบรับจากบริษัท</b><br /><FileLink f={r.files?.accept} /></div>}<Field k="note" label="หมายเหตุ / เหตุผลที่ส่งกลับ" type="textarea" v={v} set={set} /></div>
        <div className="pv"><Paper html={letter(kind, r, cfg, { signed: true })} /></div>
      </div>
    </Modal>
  );
}
