import { useState } from 'react';
import Icon from './Icon.jsx';
import { ROLES } from '../lib/constants.js';
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { needsHead } from '../lib/domain.js';
import { usePending } from '../views/usePending.js';

export function EmailLogin() {
  const ui = useUi();
  const [name, setName] = useState(ui.rawName || '');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sentCode, setSentCode] = useState('');
  const [step, setStep] = useState('email');
  const [error, setError] = useState('');

  const sendCode = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!name.trim()) { setError('กรุณากรอกชื่อ-นามสกุล'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) { setError('กรุณากรอกอีเมลให้ถูกต้อง'); return; }
    const nextCode = String(Math.floor(100000 + Math.random() * 900000));
    setSentCode(nextCode);
    setCode('');
    setStep('code');
    setError('');
  };

  const verify = (e) => {
    e.preventDefault();
    if (code.trim() !== sentCode) { setError('รหัสยืนยันไม่ถูกต้อง'); return; }
    ui.signIn(email, name);
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <div className="login-logo"><Icon name="briefcase" /></div>
          <div>
            <p className="login-kicker">ระบบบริหารจัดการการฝึกงาน</p>
            <h1 id="login-title">{step === 'email' ? 'เข้าสู่ระบบด้วยอีเมล' : 'ยืนยันอีเมลของคุณ'}</h1>
          </div>
        </div>
        {step === 'email' ? (
          <form onSubmit={sendCode} className="login-form">
            <label>ชื่อ-นามสกุล
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อและนามสกุล" autoComplete="name" />
            </label>
            <label>อีเมล
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="name@example.com" autoComplete="email" />
            </label>
            {error && <div className="login-error" role="alert">{error}</div>}
            <button className="b-blue login-submit" type="submit">ส่งรหัสยืนยัน <Icon name="arrow-right" /></button>
            <p className="login-note">ระบบใช้รหัสยืนยันเพื่อตรวจสอบผู้ใช้งานสำหรับการบันทึกข้อมูลในอุปกรณ์นี้</p>
          </form>
        ) : (
          <form onSubmit={verify} className="login-form">
            <p className="login-email">รหัสยืนยันสำหรับ <b>{email.trim()}</b></p>
            <label>รหัสยืนยัน 6 หลัก
              <input className="otp-input" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" />
            </label>
            <div className="demo-code" role="status">
              <span>โหมดสาธิต รหัส OTP:</span> <b>{sentCode}</b>
            </div>
            {error && <div className="login-error" role="alert">{error}</div>}
            <button className="b-blue login-submit" type="submit" disabled={code.length !== 6}>ยืนยันและเข้าสู่ระบบ <Icon name="check" /></button>
            <button className="lnk login-resend" type="button" onClick={() => { setStep('email'); setError(''); }}>เปลี่ยนอีเมลหรือขอรหัสใหม่</button>
          </form>
        )}
      </section>
    </main>
  );
}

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
      <div className="me"><div className="account-chip" title={ui.authUser?.email}><span className="account-avatar">{(ui.authUser?.name || ui.name || 'U').trim().charAt(0)}</span><span><b>{ui.authUser?.name || ui.name}</b><small>{ui.authUser?.email}</small></span></div>
        <button type="button" title="ตั้งค่าภาควิชา" aria-label="ตั้งค่าภาควิชา" onClick={() => ui.open('settings')}><Icon name="settings" /></button>
        <button type="button" title="ออกจากระบบ" aria-label="ออกจากระบบ" onClick={ui.signOut}><Icon name="log-out" /></button></div>
    </div></header>
  );
}

export const Toast = () => { const { toastMsg } = useUi(); return <div className={'toast' + (toastMsg ? ' on' : '')} role="status">{toastMsg}</div>; };
