// Workflow rules: pure functions over a request (r), the companies map and the config.
import { companyKey, gradeOf, parseSeq, today } from './utils.js';
import { PLACED } from './constants.js';

export const needsHead = (cfg) => cfg.headSign !== false;
export const advScore = (r) => (r.advEval ? Math.round((r.advEval.scores.reduce((a, b) => a + (+b || 0), 0) / 25) * 40) : null);
export const companyOf = (r, comps) => comps.get(companyKey(r.company));
export const advisorOf = (r, comps) => companyOf(r, comps)?.advisor || '';
export const logHours = (r) => (r.log || []).reduce((a, l) => a + (+l.hours || 0), 0);

/** Which of the 9 steps are done, and the current one (0-based). */
export function stepState(r, comps) {
  const c = companyOf(r, comps);
  const done = [r.status !== 'RETURNED', !!r.docs?.request?.signed, !!r.files?.accept, !!r.docs?.referral?.signed,
    !!r.docs?.referral?.signed, !!c?.advisor, !!c?.visit, !!r.advEval, r.status === 'DONE'];
  let cur = done.findIndex((x) => !x);
  if (cur < 0) cur = 8;
  return { done, cur };
}

/** Students grouped by company, for companies that have accepted at least one student. */
export function companyGroups(reqs, comps) {
  const g = new Map();
  for (const r of reqs.values()) {
    if (!PLACED.includes(r.status)) continue;
    const k = companyKey(r.company);
    if (!g.has(k)) g.set(k, { key: k, name: r.company, list: [], c: comps.get(k) });
    g.get(k).list.push(r);
  }
  return [...g.values()];
}

export function nextSeq(reqs, comps) {
  let mx = 0;
  for (const r of reqs.values()) for (const k of ['request', 'referral']) mx = Math.max(mx, +r.docs?.[k]?.seq || 0);
  for (const c of comps.values()) mx = Math.max(mx, +c.doc?.seq || 0);
  return mx + 1;
}
export const formatNo = (cfg, seq) => `${cfg.prefix || ''}${seq}/${cfg.year || String(new Date().getFullYear() + 543)}`;

export function addLog(r, step, actor, note) {
  r.hist = r.hist || [];
  r.hist.push({ step, by: actor.name, role: actor.role, at: Date.now(), note: note || '' });
}

export function sign(r, kind, cfg, actor) {
  r.docs[kind].signed = today();
  r.docs[kind].signer = cfg.head || actor.name;
  r.status = kind === 'request' ? 'WAIT_ACC' : 'INTERN';
}

/** Step 2 / 4: issue a letter; it waits for the head's e-signature when that setting is on. */
export function issue(r, kind, no, date, note, cfg, actor) {
  r.docs = r.docs || {};
  r.docs[kind] = { no, seq: parseSeq(no), date };
  r.returnNote = '';
  const step = kind === 'request' ? 2 : 4;
  if (needsHead(cfg)) {
    r.status = kind === 'request' ? 'REQ_SIGN' : 'DISP_SIGN';
    addLog(r, step, actor, 'ออกหนังสือเลขที่ ' + no + ' เสนอหัวหน้าภาค' + (note ? ' · ' + note : ''));
  } else {
    sign(r, kind, cfg, actor);
    addLog(r, step, actor, 'ออกหนังสือเลขที่ ' + no + ' ลงนามอิเล็กทรอนิกส์' + (note ? ' · ' + note : ''));
  }
}

export function finalGrade(r, companyScore, actor) {
  const a = advScore(r);
  const co = Math.min(60, Math.max(0, +companyScore || 0));
  const total = a + co;
  return { adv: a, co, total, letter: gradeOf(total), date: today(), by: actor.name };
}
