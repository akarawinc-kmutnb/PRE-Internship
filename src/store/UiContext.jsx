// UI state: role, current user name, filters, open dialog, toast. Survives page updates via claude.hot.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ROLES } from '../lib/constants.js';
import { drafts } from './drafts.js';

const UiCtx = createContext(null);
export const useUi = () => useContext(UiCtx);
const UI_KEY = 'intern.ui3';

const saved = (() => { try { return JSON.parse(localStorage.getItem(UI_KEY) || '{}'); } catch { return {}; } })();
const savedAuth = (() => {
  try {
    const user = JSON.parse(localStorage.getItem('intern.auth') || 'null');
    return user?.expiresAt > Date.now() ? user : null;
  } catch { return null; }
})();

export function UiProvider({ children, initial }) {
  const [role, setRole] = useState(initial?.role || saved.role || 'staff');
  const [sid, setSid] = useState(initial?.sid ?? saved.sid ?? '');
  const [advTab, setAdvTab] = useState(initial?.advTab || saved.advTab || 'my');
  const [filter, setFilter] = useState(initial?.filter || 'ALL');
  const [query, setQuery] = useState(initial?.query || '');
  const [name, setNameState] = useState(() => { try { return localStorage.getItem('intern.me') || ''; } catch { return ''; } });
  const [authUser, setAuthUser] = useState(() => {
    return savedAuth;
  });
  const [dialog, setDialog] = useState(initial?.dialog || null);
  const [toastMsg, setToastMsg] = useState('');
  const timer = useRef();

  useEffect(() => { try { localStorage.setItem(UI_KEY, JSON.stringify({ role, sid, advTab })); } catch {} }, [role, sid, advTab]);
  const setName = (v) => { setNameState(v); try { localStorage.setItem('intern.me', v); } catch {} };
  const signIn = (email, displayName, idToken, expiresAt) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = displayName.trim();
    const user = { email: cleanEmail, name: cleanName, idToken, expiresAt, verifiedAt: Date.now() };
    setAuthUser(user);
    setName(cleanName);
    try { localStorage.setItem('intern.auth', JSON.stringify(user)); } catch {}
  };
  const signOut = () => {
    setAuthUser(null);
    try { localStorage.removeItem('intern.auth'); } catch {}
  };
  const toast = useCallback((m) => { setToastMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setToastMsg(''), 3200); }, []);
  const open = (type, props = {}) => { delete drafts[type]; setDialog({ type, props }); };
  const close = () => { if (dialog) delete drafts[dialog.type]; setDialog(null); };

  const actor = { name: name.trim() || ROLES[role][0], role: ROLES[role][0] };
  const state = { role, sid, advTab, filter, query, dialog };
  const ref = useRef(state); ref.current = state;
  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ ...ref.current, drafts: JSON.parse(JSON.stringify(drafts)) })); }, []);

  const value = { role, setRole, sid, setSid, advTab, setAdvTab, filter, setFilter, query, setQuery, name: name.trim(), rawName: name, setName,
    authUser, signIn, signOut, isAuthenticated: !!authUser, dialog, open, close, toast, toastMsg, actor };
  return <UiCtx.Provider value={value}>{children}</UiCtx.Provider>;
}
