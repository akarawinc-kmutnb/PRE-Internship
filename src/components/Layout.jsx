import Icon from './Icon.jsx';
import { ROLES } from '../lib/constants.js';
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { needsHead } from '../lib/domain.js';
import { usePending } from '../views/usePending.js';

export function RoleBar() {
  const { mode, cfg } = useData();
  const ui = useUi();
  const pending = usePending();
  const banner = mode === 'db' ? 'เชื่อมต่อฐานข้อมูลกลางแล้ว ทุกคนเห็นข้อมูลชุดเดียวกัน' : mode === 'local' ? (window.claude ? 'โหมดออฟไลน์: ข้อมูลบันทึกเฉพาะในเบราว์เซอร์นี้' : 'ข้อมูลและไฟล์แนบบันทึกในเบราว์เซอร์นี้ สำรองหรือย้ายข้อมูลได้ที่ปุ่มตั้งค่า') : 'กำลังเชื่อมต่อฐานข้อมูล…';
  return (
    <div className="rolebar"><div className="wrap rb">
      <div className="hint"><span className="dot" /><span>{banner}</span></div>
      <div className="seg" role="group" aria-label="เลือกบทบาท">
        {Object.entries(ROLES).filter(([k]) => k !== 'head' || needsHead(cfg)).map(([k, [t, ic]]) => (
          <button key={k} type="button" aria-pressed={ui.role === k} onClick={() => { ui.setRole(k); ui.setFilter('ALL'); }}><Icon name={ic} />{t}{pending[k] ? ` (${pending[k]})` : ''}</button>
        ))}
      </div>
    </div></div>
  );
}

export function Header() {
  const { cfg } = useData();
  const ui = useUi();
  return (
    <header className="app"><div className="wrap hd">
      <div className="logo"><div className="ic"><Icon name="briefcase" /></div><div><h1>ระบบบริหารจัดการการฝึกงาน</h1><p>{[cfg.dept, cfg.fac, cfg.uni].filter(Boolean).join(' · ')}{cfg.term ? ' • ภาคการศึกษา ' + cfg.term : ''}</p></div></div>
      <div className="me"><input value={ui.rawName} onChange={(e) => ui.setName(e.target.value)} placeholder="ชื่อของคุณ (บันทึกเป็นผู้ดำเนินการ)" aria-label="ชื่อผู้ใช้งาน" />
        <button type="button" title="ตั้งค่าภาควิชา" aria-label="ตั้งค่าภาควิชา" onClick={() => ui.open('settings')}><Icon name="settings" /></button></div>
    </div></header>
  );
}

export const Toast = () => { const { toastMsg } = useUi(); return <div className={'toast' + (toastMsg ? ' on' : '')} role="status">{toastMsg}</div>; };
