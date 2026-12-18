// Department staff: KPI cards, searchable table, per-row actions, bulk letter issuing.
import { useState } from 'react';
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { STATUS } from '../lib/constants.js';
import { advisorOf, advScore, formatNo, issue, needsHead, nextSeq, stepState } from '../lib/domain.js';
import { today } from '../lib/utils.js';
import { Badge, Btn, FlowSteps, KpiCard } from '../components/ui.jsx';

function RowAction({ r }) {
  const { open } = useUi();
  switch (r.status) {
    case 'REQ': return <Btn small kind="amber" icon="file-signature" onClick={() => open('issue', { kind: 'request', id: r.id })}>ตรวจและออกหนังสือขอความอนุเคราะห์</Btn>;
    case 'ACC': return <Btn small kind="indigo" icon="file-check-2" onClick={() => open('issue', { kind: 'referral', id: r.id })}>ตรวจใบตอบรับและออกหนังสือส่งตัว</Btn>;
    case 'EVAL': return <Btn small kind="emerald" icon="award" onClick={() => open('grade', { id: r.id })}>ตรวจใบประเมินและสรุปเกรด</Btn>;
    case 'WAIT_ACC': return <Btn small icon="upload-cloud" onClick={() => open('acceptance', { id: r.id })}>แนบใบตอบรับแทนนักศึกษา</Btn>;
    case 'INTERN': return <Btn small icon="file-spreadsheet" onClick={() => open('companyEval', { id: r.id })}>แนบใบประเมินแทนนักศึกษา</Btn>;
    case 'REQ_SIGN': case 'DISP_SIGN': return <span className="mut small">รอหัวหน้าภาควิชาลงนาม</span>;
    case 'RETURNED': return <span className="mut small">รอนักศึกษาแก้ไข</span>;
    case 'DONE': return <span className="mut small">รวม {r.grade?.total} คะแนน</span>;
    default: return null;
  }
}

export default function StaffView() {
  const { reqs, comps, cfg, saveReq } = useData();
  const ui = useUi();
  const [sel, setSel] = useState(() => new Set());
  const [confirmBulk, setConfirmBulk] = useState(false);
  const all = [...reqs.values()];
  const cnt = (k) => all.filter((r) => r.status === k).length;
  const head = needsHead(cfg);
  const tiles = [['REQ', cnt('REQ')], ...(head ? [['SIGN', cnt('REQ_SIGN') + cnt('DISP_SIGN')]] : []), ['WAIT_ACC', cnt('WAIT_ACC')], ['ACC', cnt('ACC')], ['INTERN', cnt('INTERN')], ['EVAL', cnt('EVAL')], ['DONE', cnt('DONE')]];
  const tileInfo = (k) => (k === 'SIGN' ? ['รอหัวหน้าลงนาม', 'violet', 'ขั้น 2 และ 4', 'pen-tool'] : STATUS[k]);

  const q = ui.query.toLowerCase();
  const list = all
    .filter((r) => ui.filter === 'ALL' || r.status === ui.filter || (ui.filter === 'SIGN' && ['REQ_SIGN', 'DISP_SIGN'].includes(r.status)))
    .filter((r) => !q || [r.name, r.sid, r.company, advisorOf(r, comps)].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const bulkable = [...sel].filter((id) => ['REQ', 'ACC'].includes(reqs.get(id)?.status));
  const toggle = (id, on) => setSel((s) => { const n = new Set(s); on ? n.add(id) : n.delete(id); return n; });

  const bulkIssue = () => {
    if (!confirmBulk) return setConfirmBulk(true);
    let seq = nextSeq(reqs, comps);
    for (const id of bulkable) {
      const c = structuredClone(reqs.get(id));
      issue(c, c.status === 'REQ' ? 'request' : 'referral', formatNo(cfg, seq++), today(), 'ออกแบบกลุ่ม', cfg, ui.actor);
      saveReq(c);
    }
    ui.toast(`ออกหนังสือแล้ว ${bulkable.length} ฉบับ`); setSel(new Set()); setConfirmBulk(false);
  };

  const copyTable = () => {
    const rows = [['รหัส', 'ชื่อ', 'บริษัท', 'สถานะ', 'อาจารย์นิเทศก์', 'คะแนนอาจารย์ (40)', 'คะแนนบริษัท (60)', 'รวม', 'เกรด']]
      .concat(all.map((r) => [r.sid, r.name, r.company, STATUS[r.status]?.[0], advisorOf(r, comps), advScore(r) ?? '', r.grade?.co ?? '', r.grade?.total ?? '', r.grade?.letter ?? '']));
    navigator.clipboard.writeText(rows.map((x) => x.map((c) => String(c ?? '').replace(/\t|\n/g, ' ')).join('\t')).join('\n'))
      .then(() => ui.toast('คัดลอกแล้ว วางใน Excel ได้เลย'), () => ui.toast('คัดลอกไม่ได้'));
  };

  return (
    <>
      <div className="row">
        <div><h2>แดชบอร์ดติดตามสถานะและจัดการเอกสาร</h2><p className="mut small" style={{ margin: '2px 0 0' }}>กดการ์ดสถานะเพื่อกรองรายชื่อ หรือกดปุ่มดำเนินการในตารางเพื่อออกเอกสาร</p></div>
        <div className="filters">
          {bulkable.length > 0 && <Btn kind="indigo" icon="files" onClick={bulkIssue}>{confirmBulk ? `ยืนยันออกหนังสือ ${bulkable.length} ฉบับ` : `ออกเอกสารแบบกลุ่ม (${bulkable.length})`}</Btn>}
          <Btn icon="user-plus" onClick={() => ui.open('request')}>เพิ่มคำร้องแทนนักศึกษา</Btn>
          <Btn icon="copy" onClick={copyTable}>คัดลอกตาราง</Btn>
        </div>
      </div>
      <div className="kpis">{tiles.map(([k, n]) => { const t = tileInfo(k); return <KpiCard key={k} label={t[0]} color={t[1]} sub={t[2]} icon={t[3]} count={n} active={ui.filter === k} onClick={() => ui.setFilter(ui.filter === k ? 'ALL' : k)} />; })}</div>
      <div className="panel filters">
        <input type="search" value={ui.query} onChange={(e) => ui.setQuery(e.target.value)} placeholder="ค้นหาชื่อนักศึกษา รหัสนักศึกษา บริษัท หรืออาจารย์" aria-label="ค้นหา" />
        <select value={ui.filter} onChange={(e) => ui.setFilter(e.target.value)} aria-label="กรองตามสถานะ">
          <option value="ALL">ทุกสถานะ</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[0]}{k === 'REQ_SIGN' ? ' (ขั้น 2)' : k === 'DISP_SIGN' ? ' (ขั้น 4)' : ''}</option>)}
          {head && <option value="SIGN">รอหัวหน้าลงนาม (ทั้งหมด)</option>}
        </select>
        {(ui.filter !== 'ALL' || ui.query) && <Btn onClick={() => { ui.setFilter('ALL'); ui.setQuery(''); }}>ล้างตัวกรอง</Btn>}
      </div>
      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        {list.length ? (
          <table className="stack">
            <thead><tr><th style={{ width: 40 }}><input type="checkbox" className="chk" aria-label="เลือกทั้งหมด" checked={list.length > 0 && list.every((r) => sel.has(r.id))} onChange={(e) => setSel(e.target.checked ? new Set(list.map((r) => r.id)) : new Set())} /></th><th>รหัส / ชื่อ-นามสกุล</th><th>บริษัท / ตำแหน่ง</th><th>อาจารย์นิเทศก์</th><th>สถานะปัจจุบัน (9 ขั้นตอน)</th><th>ดำเนินการ</th></tr></thead>
            <tbody>{list.map((r) => { const { cur } = stepState(r, comps); const adv = advisorOf(r, comps); return (
              <tr key={r.id}>
                <td><input type="checkbox" className="chk" aria-label="เลือก" checked={sel.has(r.id)} onChange={(e) => toggle(r.id, e.target.checked)} /></td>
                <td><button type="button" className="lnk" onClick={() => ui.open('detail', { id: r.id })}><b>{r.name}</b><br /><span className="mut small">{r.sid}</span></button></td>
                <td>{r.company}<br /><span className="mut small">{r.position}</span></td>
                <td className="small">{adv || <span className="mut">ยังไม่มี</span>}</td>
                <td><Badge status={r.status} /><div className="mut small" style={{ marginTop: 3 }}>{r.status === 'DONE' ? 'เกรด ' + (r.grade?.letter || '') : `ขั้นที่ ${cur + 1}/9`}</div></td>
                <td><RowAction r={r} /></td>
              </tr>); })}</tbody>
          </table>
        ) : <div className="empty"><p>{all.length ? 'ไม่พบข้อมูลที่ตรงกับเงื่อนไข' : 'ยังไม่มีคำร้อง นักศึกษาเริ่มยื่นได้ที่มุมมอง "นักศึกษา"'}</p></div>}
      </div>
      <FlowSteps />
    </>
  );
}
