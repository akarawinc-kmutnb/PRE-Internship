// Head of department: letters waiting for an e-signature, one by one or in bulk.
import { useState } from 'react';
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { DOC_TITLES, HEAD_TODO } from '../lib/constants.js';
import { addLog, sign } from '../lib/domain.js';
import { thDate } from '../lib/utils.js';
import { Btn, Empty } from '../components/ui.jsx';

export default function HeadView() {
  const { reqs, cfg, saveReq } = useData();
  const ui = useUi();
  const [sel, setSel] = useState(() => new Set());
  const [sure, setSure] = useState(false);
  const list = [...reqs.values()].filter((r) => HEAD_TODO.includes(r.status)).sort((a, b) => (a.updated || 0) - (b.updated || 0));
  const kindOf = (r) => (r.status === 'REQ_SIGN' ? 'request' : 'referral');
  const signAll = () => {
    const ids = [...sel].filter((id) => HEAD_TODO.includes(reqs.get(id)?.status));
    if (!ids.length) return ui.toast('เลือกหนังสือที่จะลงนามก่อน');
    if (!sure) return setSure(true);
    for (const id of ids) { const c = structuredClone(reqs.get(id)); const k = kindOf(c); sign(c, k, cfg, ui.actor); addLog(c, k === 'request' ? 2 : 4, ui.actor, 'หัวหน้าภาคลงนามแล้ว (หลายฉบับ)'); saveReq(c); }
    ui.toast(`ลงนามแล้ว ${ids.length} ฉบับ`); setSel(new Set()); setSure(false);
  };
  return (
    <>
      <div className="row">
        <div><h2>หนังสือรอลงนามอิเล็กทรอนิกส์ ({list.length})</h2><p className="mut small" style={{ margin: '2px 0 0' }}>เปิดดูร่างหนังสือก่อนลงนาม หรือเลือกหลายฉบับแล้วลงนามพร้อมกัน</p></div>
        {list.length > 0 && <div className="filters"><Btn onClick={() => setSel(list.every((r) => sel.has(r.id)) ? new Set() : new Set(list.map((r) => r.id)))}>เลือกทั้งหมด</Btn><Btn kind="violet" icon="pen-tool" onClick={signAll}>{sure ? `ยืนยันลงนาม ${sel.size} ฉบับ` : 'ลงนามฉบับที่เลือก'}</Btn></div>}
      </div>
      {list.length ? <div className="cards">{list.map((r) => { const k = kindOf(r); return (
        <div className="card" key={r.id}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <input type="checkbox" className="chk" aria-label="เลือก" checked={sel.has(r.id)} onChange={(e) => setSel((s) => { const n = new Set(s); e.target.checked ? n.add(r.id) : n.delete(r.id); return n; })} />
            <div><b>{DOC_TITLES[k]}</b><div className="mut small">เลขที่ {r.docs?.[k]?.no} · {thDate(r.docs?.[k]?.date)}</div></div>
          </div>
          <div className="small"><b>{r.name}</b> ({r.sid})<br />{r.company}</div>
          <div className="act"><Btn small kind="violet" icon="eye" onClick={() => ui.open('headSign', { id: r.id })}>ดูร่างและลงนาม</Btn></div>
        </div>); })}</div> : <Empty>ไม่มีหนังสือรอลงนาม</Empty>}
    </>
  );
}
