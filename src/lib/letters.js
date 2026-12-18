// Official letters as HTML strings. Every value from data goes through esc(), so the strings are safe to render.
import { esc, thDate, blobUrl } from './utils.js';

const P = (t) => `<p style="text-indent:2.5em">${t}</p>`;
const student = (r) => `<b>${esc(r.name)}</b> รหัสนักศึกษา ${esc(r.sid)}${r.year ? ' ชั้นปีที่ ' + esc(r.year) : ''}${r.major ? ' สาขาวิชา' + esc(r.major) : ''}`;
const period = (r) => (r.start ? `ระหว่างวันที่ ${thDate(r.start)} ถึงวันที่ ${thDate(r.end)}` : 'ตามช่วงเวลาที่หน่วยงานกำหนด');
const addressee = (r) => `${esc(r.contact || 'ผู้จัดการฝ่ายทรัพยากรบุคคล')} ${esc(r.company)}`;

function head(cfg, no, date) {
  return `<p class="crest">${esc(cfg.uni)}</p><div style="display:flex;justify-content:space-between;gap:12px"><p>ที่ ${esc(no || '…………')}</p><p class="r">${esc([cfg.dept, cfg.fac].filter(Boolean).join(' '))}<br>${esc(cfg.addr).replace(/\n/g, '<br>')}</p></div><p class="c" style="margin-left:40%">${thDate(date)}</p>`;
}

function signature(cfg, signed, abs) {
  const img = signed && blobUrl(cfg.sig) ? `<img src="${(abs && !cfg.sig.dataUrl ? location.origin : '') + blobUrl(cfg.sig)}" alt="" style="height:48px"><br>` : '';
  const stampTxt = signed && !blobUrl(cfg.sig) ? '<span class="esig">ลงนามอิเล็กทรอนิกส์</span><br>' : '';
  return `<p style="margin:26px 0 0 48%" class="c">ขอแสดงความนับถือ</p><p style="margin:${signed ? '6px' : '40px'} 0 0 48%" class="c">${img}${stampTxt}(${esc(cfg.head || '……………………………………')})<br>${esc(cfg.headTitle || 'หัวหน้าภาควิชา')}${esc((cfg.dept || '').replace(/^ภาควิชา/, ''))}</p><p style="margin-top:26px">${esc(cfg.dept)}<br>โทร. ${esc(cfg.phone || '…………')}</p>`;
}

/** kind: request | referral | form | evalform. o.override replaces doc no/date (live preview), o.signed forces the signature, o.abs = absolute image urls (Word file). */
export function letter(kind, r, cfg, o = {}) {
  const d = { ...(r.docs?.[kind] || {}), ...(o.override || {}) };
  const signed = o.signed ?? d.signed;
  if (kind === 'request')
    return head(cfg, d.no, d.date) + `<p>เรื่อง ขอความอนุเคราะห์รับนักศึกษาเข้าฝึกประสบการณ์วิชาชีพ</p><p>เรียน ${addressee(r)}</p><p>สิ่งที่ส่งมาด้วย แบบตอบรับนักศึกษาเข้าฝึกงาน จำนวน 1 ฉบับ</p>`
      + P(`ด้วย${esc(cfg.dept)} ${esc(cfg.fac)} ${esc(cfg.uni)} ได้จัดให้มีการฝึกประสบการณ์วิชาชีพสำหรับนักศึกษา เพื่อเสริมสร้างทักษะการปฏิบัติงานจริงก่อนสำเร็จการศึกษา`)
      + P(`ในการนี้ ภาควิชาฯ จึงขอความอนุเคราะห์ท่านรับ ${student(r)} เข้าฝึกงาน${r.position ? 'ในตำแหน่ง ' + esc(r.position) : ''} ${period(r)} และโปรดแจ้งผลการพิจารณาตามแบบตอบรับที่ส่งมาด้วย โดยส่งไฟล์ที่ลงนามแล้วให้นักศึกษาทางอีเมลได้`)
      + P('จึงเรียนมาเพื่อโปรดพิจารณาให้ความอนุเคราะห์ และขอขอบคุณมา ณ โอกาสนี้') + signature(cfg, signed, o.abs);
  if (kind === 'referral')
    return head(cfg, d.no, d.date) + `<p>เรื่อง ส่งตัวนักศึกษาเข้าฝึกประสบการณ์วิชาชีพ</p><p>เรียน ${addressee(r)}</p><p>อ้างถึง หนังสือที่ ${esc(r.docs?.request?.no || '…')} ลงวันที่ ${thDate(r.docs?.request?.date)}</p><p>สิ่งที่ส่งมาด้วย แบบประเมินผลการฝึกงาน จำนวน 1 ชุด</p>`
      + P(`ตามที่หน่วยงานของท่านได้ให้ความอนุเคราะห์ตอบรับ ${student(r)} เข้าฝึกงาน${r.acceptDate ? ' เมื่อวันที่ ' + thDate(r.acceptDate) : ''} ความละเอียดแจ้งแล้ว นั้น`)
      + P(`ภาควิชาฯ ขอส่งตัวนักศึกษาดังกล่าวเข้าฝึกงาน ${period(r)}${r.mentor ? ' โดยมี ' + esc(r.mentor) + ' เป็นพนักงานพี่เลี้ยง' : ''} และขอความกรุณาประเมินผลตามแบบประเมินที่ส่งมาด้วยเมื่อสิ้นสุดการฝึกงาน`)
      + P('จึงเรียนมาเพื่อโปรดทราบ และขอขอบคุณมา ณ โอกาสนี้') + signature(cfg, signed, o.abs);
  if (kind === 'form')
    return `<p class="c"><b style="font-size:19px">แบบตอบรับนักศึกษาเข้าฝึกงาน</b></p><p class="r">วันที่ ……… เดือน ……………… พ.ศ. ………</p><p>เรียน หัวหน้า${esc(cfg.dept)} ${esc(cfg.fac)} ${esc(cfg.uni)}</p>`
      + P(`ตามหนังสือที่ ${esc(r.docs?.request?.no || '……')} ลงวันที่ ${thDate(r.docs?.request?.date)} ขอความอนุเคราะห์รับ ${student(r)} เข้าฝึกงาน นั้น ${esc(r.company)} ขอแจ้งผลการพิจารณา ดังนี้`)
      + `<p style="margin-left:2.5em">☐ ยินดีรับเข้าฝึกงาน ตั้งแต่วันที่ ………………… ถึงวันที่ …………………<br>&nbsp;&nbsp;&nbsp;&nbsp;ตำแหน่ง/แผนก ………………………………<br>&nbsp;&nbsp;&nbsp;&nbsp;พนักงานพี่เลี้ยง ……………………… โทร. ……………… อีเมล ………………<br>☐ ไม่สามารถรับได้ เนื่องจาก ………………………………</p><p style="margin:36px 0 0 48%" class="c">ลงชื่อ ……………………………<br>(……………………………)<br>ตำแหน่ง ……………………………</p><p style="font-size:13px;margin-top:20px">กรอกและลงนามแล้วสแกนหรือถ่ายรูปส่งให้นักศึกษาทางอีเมล</p>`;
  if (kind === 'evalform') {
    const items = ['ความรับผิดชอบและการตรงต่อเวลา', 'ความรู้และทักษะในงาน', 'การเรียนรู้และแก้ปัญหา', 'การทำงานร่วมกับผู้อื่น', 'คุณภาพของงาน', 'ความประพฤติและระเบียบวินัย'];
    return `<p class="c"><b style="font-size:19px">แบบประเมินผลการฝึกงาน (สำหรับสถานประกอบการ) คะแนนเต็ม 60</b></p><p>นักศึกษา ${student(r)}<br>สถานประกอบการ ${esc(r.company)} · ${period(r)}</p><table style="width:100%;border-collapse:collapse" border="1" cellpadding="6">${items.map((t, i) => `<tr><td>${i + 1}. ${t}</td><td style="width:26%">……… / 10</td></tr>`).join('')}<tr><td><b>รวม</b></td><td>……… / 60</td></tr></table><p style="margin-top:12px">ความเห็นพี่เลี้ยง …………………………………………………………</p><p style="margin:36px 0 0 48%" class="c">ลงชื่อ ……………………………<br>(……………………………)<br>ผู้ประเมิน</p><p style="font-size:13px;margin-top:20px">เมื่อกรอกแล้วสแกนส่งให้นักศึกษาหรือภาควิชาทางอีเมล</p>`;
  }
  return '';
}

/** Supervision letter for one company (all its students). */
export function visitLetter(c, list, cfg, o = {}) {
  const v = { ...(c.visit || {}), ...(o.visit || {}) };
  const d = { ...(c.doc || {}), ...(o.doc || {}) };
  const r0 = list[0] || {};
  const where = v.mode === 'ออนไลน์' ? 'ผ่านระบบประชุมออนไลน์' : 'ณ สถานประกอบการของท่าน';
  return head(cfg, d.no, d.date) + `<p>เรื่อง ขอความอนุเคราะห์อาจารย์เข้านิเทศนักศึกษาฝึกงาน</p><p>เรียน ${esc(r0.contact || 'ผู้จัดการฝ่ายทรัพยากรบุคคล')} ${esc(c.name)}</p>`
    + P(`ตามที่หน่วยงานของท่านได้ให้ความอนุเคราะห์รับนักศึกษาของ${esc(cfg.dept)} เข้าฝึกงาน จำนวน ${list.length} คน ได้แก่ ${list.map(student).join(', ')} นั้น`)
    + P(`ในการนี้ ภาควิชาฯ ได้มอบหมายให้ <b>${esc(c.advisor || '……………')}</b> เป็นอาจารย์นิเทศก์ เข้านิเทศการฝึกงานในวันที่ <b>${thDate(v.date)}</b> เวลา <b>${esc(v.time || '……')}</b> ${where}${v.where ? ' (' + esc(v.where) + ')' : ''} เพื่อติดตามผลการปฏิบัติงานและรับฟังข้อเสนอแนะ จึงใคร่ขอความอนุเคราะห์ในการอำนวยความสะดวกตามวันและเวลาดังกล่าว`)
    + P('จึงเรียนมาเพื่อโปรดพิจารณาให้ความอนุเคราะห์ และขอขอบคุณมา ณ โอกาสนี้') + signature(cfg, true, o.abs);
}

/** Wraps a letter as a Word-readable .doc (HTML) document. */
export const wordDoc = (title, body) => '\ufeff' + `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:'TH Sarabun New','TH SarabunPSK',Sarabun,sans-serif;font-size:16pt;line-height:1.4}.c,.crest{text-align:center}.r{text-align:right}p{margin:0 0 6pt}</style></head><body>${body}</body></html>`;
