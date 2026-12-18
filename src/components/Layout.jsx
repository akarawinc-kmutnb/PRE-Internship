import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { ROLES } from '../lib/constants.js';
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { needsHead } from '../lib/domain.js';
import { usePending } from '../views/usePending.js';

export function EmailLogin() {
  const ui = useUi();
  const googleButton = useRef(null);
  const [error, setError] = useState('');
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    const initialize = () => {
      if (cancelled || !window.google?.accounts?.id || !googleButton.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          try {
            const base64 = response.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            const bytes = Uint8Array.from(window.atob(base64), (c) => c.charCodeAt(0));
            const payload = JSON.parse(new TextDecoder().decode(bytes));
            if (!payload.email_verified || !payload.email) throw new Error('อีเมลยังไม่ได้ยืนยันโดย Google');
            ui.signIn(payload.email, payload.name || payload.email, response.credential, Number(payload.exp) * 1000);
          } catch (e) {
            setError(e.message || 'ไม่สามารถยืนยันบัญชี Google ได้');
          }
        },
      });
      googleButton.current.replaceChildren();
      window.google.accounts.id.renderButton(googleButton.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        width: 380,
        locale: 'th',
      });
    };

    if (window.google?.accounts?.id) initialize();
    else {
      const existing = document.querySelector('script[data-google-identity]');
      if (existing) existing.addEventListener('load', initialize, { once: true });
      else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.dataset.googleIdentity = 'true';
        script.onload = initialize;
        document.head.appendChild(script);
      }
    }
    return () => { cancelled = true; };
  }, [clientId]);

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <div className="login-logo"><Icon name="briefcase" /></div>
          <div>
            <p className="login-kicker">ระบบบริหารจัดการการฝึกงาน</p>
            <h1 id="login-title">เข้าสู่ระบบด้วย Google</h1>
          </div>
        </div>
        {clientId ? (
          <div className="google-login">
            <div ref={googleButton} className="google-button" aria-label="เข้าสู่ระบบด้วย Google" />
            {error && <div className="login-error" role="alert">{error}</div>}
            <p className="login-note">เข้าใช้งานด้วยบัญชีอีเมล Google ที่มีการยืนยันตัวตนแล้ว</p>
          </div>
        ) : (
          <div className="login-error" role="alert">
            ยังไม่ได้ตั้งค่า Google OAuth Client ID<br />
            ให้กำหนด <b>VITE_GOOGLE_CLIENT_ID</b> ในไฟล์ <b>.env</b>
          </div>
        )}
      </section>
    </main>
  );
}

export function RoleBar() {
  const { mode, cfg } = useData();
  const ui = useUi();
  const pending = usePending();
  const banner = mode === 'db' ? 'เชื่อมต่อฐานข้อมูลกลางแล้ว ทุกคนเห็นข้อมูลชุดเดียวกัน' : mode === 'sheets' ? 'เชื่อมต่อ Google Sheets แล้ว · ไฟล์แนบยังอยู่ในเบราว์เซอร์ผู้ส่ง' : mode === 'sheets-auth' ? 'เข้าสู่ระบบด้วย Google เพื่อเชื่อมต่อฐานข้อมูล' : mode === 'sheets-error' ? 'เชื่อมต่อ Google Sheets ไม่สำเร็จ' : mode === 'local' ? (window.claude ? 'โหมดออฟไลน์: ข้อมูลบันทึกเฉพาะในเบราว์เซอร์นี้' : 'ข้อมูลและไฟล์แนบบันทึกในเบราว์เซอร์นี้ สำรองหรือย้ายข้อมูลได้ที่ปุ่มตั้งค่า') : 'กำลังเชื่อมต่อฐานข้อมูล…';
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
        <button type="button" title="ออกจากระบบ" aria-label="ออกจากระบบ" onClick={() => { window.google?.accounts?.id?.disableAutoSelect(); ui.signOut(); }}><Icon name="log-out" /></button></div>
    </div></header>
  );
}

export const Toast = () => { const { toastMsg } = useUi(); return <div className={'toast' + (toastMsg ? ' on' : '')} role="status">{toastMsg}</div>; };
