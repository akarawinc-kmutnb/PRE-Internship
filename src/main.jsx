import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const STORAGE_KEY = 'paperless_internship_react_v1';

const phases = [
  ['Phase 1', 'ยื่นคำร้องและขออนุเคราะห์'],
  ['Phase 2', 'ตอบรับและออกหนังสือส่งตัว'],
  ['Phase 3', 'จัดอาจารย์นิเทศและนัดหมาย'],
  ['Phase 4', 'การนิเทศและประเมินผล'],
  ['Phase 5', 'สรุปผลและส่งรายงาน']
];

const statuses = {
  draft_submitted: { label: 'รอเจ้าหน้าที่ตรวจคำร้อง', phase: 1 },
  req_pending_sign: { label: 'รอหัวหน้าภาคลงนาม', phase: 1 },
  req_signed: { label: 'รอการตอบรับจากบริษัท', phase: 2 },
  company_accepted: { label: 'บริษัทตอบรับแล้ว', phase: 2 },
  ref_pending_sign: { label: 'รอหัวหน้าภาคลงนามหนังสือส่งตัว', phase: 2 },
  ref_signed: { label: 'กำลังฝึกงาน / รออาจารย์นิเทศ', phase: 3 },
  advisor_assigned: { label: 'จัดอาจารย์นิเทศแล้ว', phase: 3 },
  visit_pending_doc: { label: 'นัดหมายแล้ว รอหนังสือเข้านิเทศ', phase: 3 },
  visit_ready: { label: 'พร้อมการนิเทศและประเมิน', phase: 4 },
  evaluated: { label: 'ประเมินครบ รอส่งรายงาน', phase: 5 },
  completed: { label: 'เสร็จสิ้นกระบวนการฝึกงาน', phase: 6 }
};

const initialRequests = [
  {
    id: 'REQ-2026-001',
    studentId: '65010101',
    studentName: 'นายธนกร วัฒนากูล',
    major: 'วิศวกรรมซอฟต์แวร์',
    companyName: 'บริษัท เทคอินโนเวชั่น จำกัด',
    position: 'Frontend Developer Intern',
    startDate: '2026-05-01',
    endDate: '2026-07-31',
    status: 'req_pending_sign',
    advisorName: '',
    visitSchedule: null,
    advisorEval: null,
    companyEval: null,
    finalReport: null,
    docs: {
      request: { no: 'อว 0603/ว.101', created: true, signed: false },
      referral: { no: 'อว 0603/ว.205', created: false, signed: false },
      visit: { no: 'อว 0603/ว.312', created: false, signed: false }
    },
    bookAssessment: null
  },
  {
    id: 'REQ-2026-002',
    studentId: '65010114',
    studentName: 'นางสาวพิมพ์ชนก สุขสวัสดิ์',
    major: 'วิทยาการข้อมูล',
    companyName: 'บริษัท ดาต้าวิชชั่น โซลูชั่น จำกัด',
    position: 'Data Analyst Intern',
    startDate: '2026-05-01',
    endDate: '2026-07-31',
    status: 'ref_signed',
    advisorName: '',
    visitSchedule: null,
    advisorEval: null,
    companyEval: null,
    finalReport: null,
    docs: {
      request: { no: 'อว 0603/ว.098', created: true, signed: true },
      referral: { no: 'อว 0603/ว.188', created: true, signed: true },
      visit: { no: 'อว 0603/ว.301', created: false, signed: false }
    },
    bookAssessment: null
  },
  {
    id: 'REQ-2026-003',
    studentId: '65010129',
    studentName: 'นายภาคิน รัตนโชติ',
    major: 'วิศวกรรมซอฟต์แวร์',
    companyName: 'บริษัท คลาวด์เนทีฟ สตูดิโอ จำกัด',
    position: 'Backend Engineer Intern',
    startDate: '2026-05-01',
    endDate: '2026-07-31',
    status: 'visit_ready',
    advisorName: 'ผศ.ดร.วิภาดา แสงสว่าง',
    visitSchedule: { mode: 'Online', date: '2026-06-15', time: '13:30', place: 'Google Meet' },
    advisorEval: null,
    companyEval: null,
    finalReport: null,
    docs: {
      request: { no: 'อว 0603/ว.082', created: true, signed: true },
      referral: { no: 'อว 0603/ว.150', created: true, signed: true },
      visit: { no: 'อว 0603/ว.290', created: true, signed: true }
    },
    bookAssessment: null
  }
];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved?.requests) throw new Error('Invalid saved state');
    return {
      activeRole: saved.activeRole || 'student',
      selectedId: saved.selectedId || saved.requests[0]?.id,
      requests: saved.requests.map(({ trainingRecords, ...request }) => ({
        ...request,
        bookAssessment: request.bookAssessment || null
      }))
    };
  } catch {
    return { requests: initialRequests, activeRole: 'student', selectedId: 'REQ-2026-001' };
  }
}

function App() {
  const [state, setState] = useState(loadState);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const selected = state.requests.find(r => r.id === state.selectedId) || state.requests[0];

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)), [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = message => setToast(message);
  const updateRequest = (id, updater) => setState(prev => ({
    ...prev,
    requests: prev.requests.map(r => r.id === id ? updater(r) : r)
  }));

  const switchRole = role => setState(prev => ({ ...prev, activeRole: role }));
  const selectRequest = id => setState(prev => ({ ...prev, selectedId: id }));

  const reset = () => {
    setState({ requests: initialRequests, activeRole: 'student', selectedId: 'REQ-2026-001' });
    setModal(null);
    notify('รีเซ็ตข้อมูลตัวอย่างเรียบร้อย');
  };

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">ก</div>
          <div><strong>ระบบฝึกงานออนไลน์</strong><small>เอกสารและบันทึกการฝึกงานดิจิทัล</small></div>
        </div>
        <nav className="roles">
          {[
            ['student', 'นักศึกษา'],
            ['staff', 'เจ้าหน้าที่ภาค'],
            ['head', 'หัวหน้าภาค'],
            ['advisor', 'อาจารย์นิเทศก์']
          ].map(([role, label]) => (
            <button key={role} className={state.activeRole === role ? 'active' : ''} onClick={() => switchRole(role)}>{label}</button>
          ))}
          <button className="company" onClick={() => setModal({ type: 'company' })}>Company Portal</button>
          <button className="reset" onClick={() => setModal({ type: 'reset' })}>รีเซ็ต</button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">ผู้ใช้งานปัจจุบัน</span>
            <h1>{state.activeRole === 'student' ? 'พื้นที่ทำงานนักศึกษา' : state.activeRole === 'staff' ? 'พื้นที่ทำงานเจ้าหน้าที่ภาควิชา' : state.activeRole === 'head' ? 'พื้นที่ทำงานหัวหน้าภาควิชา' : 'พื้นที่ทำงานอาจารย์นิเทศก์'}</h1>
          </div>
          <div className="kpis">
            <div><strong>{state.requests.length}</strong><span>คำร้องทั้งหมด</span></div>
            <div><strong>{state.requests.filter(r => r.status.includes('pending') || r.status === 'draft_submitted').length}</strong><span>รอดำเนินการ</span></div>
            <div><strong>{state.requests.filter(r => r.status === 'completed').length}</strong><span>เสร็จสิ้น</span></div>
          </div>
        </section>

        <Workflow selected={selected} />

        {selected && state.activeRole === 'student' && (
          <StudentView
            state={state}
            selected={selected}
            selectRequest={selectRequest}
            updateRequest={updateRequest}
            setModal={setModal}
            notify={notify}
          />
        )}
        {state.activeRole === 'staff' && <StaffView state={state} selected={selected} selectRequest={selectRequest} updateRequest={updateRequest} setModal={setModal} notify={notify} />}
        {state.activeRole === 'head' && <HeadView state={state} updateRequest={updateRequest} notify={notify} />}
        {state.activeRole === 'advisor' && <AdvisorView state={state} updateRequest={updateRequest} notify={notify} />}
      </main>

      {modal && (
        <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(null)}>
          {modal.type === 'reset' ? (
            <div className="modal small"><h3>รีเซ็ตข้อมูลตัวอย่างทั้งหมด?</h3><p>ข้อมูลทดสอบจะถูกคืนค่าเริ่มต้น</p><div className="actions"><button onClick={() => setModal(null)}>ยกเลิก</button><button className="danger" onClick={reset}>ยืนยันรีเซ็ต</button></div></div>
          ) : modal.type === 'book-template' ? (
            <BookTemplateModal request={selected} close={() => setModal(null)} />
          ) : modal.type === 'book-review' ? (
            <BookReviewModal
              request={state.requests.find(r => r.id === modal.requestId)}
              updateRequest={updateRequest}
              close={() => setModal(null)}
              notify={notify}
            />
          ) : modal.type === 'document' ? (
            <DocumentModal request={selected} type={modal.document} close={() => setModal(null)} />
          ) : modal.type === 'new' ? (
            <NewRequestModal
              state={state}
              setState={setState}
              close={() => setModal(null)}
              notify={notify}
            />
          ) : (
            <CompanyModal state={state} updateRequest={updateRequest} close={() => setModal(null)} notify={notify} />
          )}
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

function Workflow({ selected }) {
  if (!selected) return null;
  const status = statuses[selected.status];
  const current = status.phase;
  return (
    <section className="panel workflow">
      <div className="panel-title"><div><h2>สถานะกระบวนการฝึกงาน</h2><p>{selected.studentName} · ขั้นตอนปัจจุบัน: {status.label}</p></div></div>
      <div className="phase-grid">
        {phases.map(([title, name], index) => {
          const phase = index + 1;
          return <div key={title} className={`phase ${phase < current ? 'done' : phase === current ? 'active' : ''}`}><strong>{title}</strong><span>{name}</span></div>;
        })}
      </div>
    </section>
  );
}

function StudentView({ state, selected, selectRequest, updateRequest, setModal, notify }) {
  const signDocument = type => {
    updateRequest(selected.id, r => ({ ...r, status: type === 'request' ? 'req_signed' : 'ref_signed', docs: { ...r.docs, [type]: { ...r.docs[type], signed: true } } }));
    notify('บันทึกการลงนามเอกสารแล้ว');
  };

  return (
    <>
      <div className="tabs">
        {state.requests.map(r => <button key={r.id} className={r.id === selected.id ? 'active' : ''} onClick={() => selectRequest(r.id)}>{r.studentName}</button>)}
        <button onClick={() => setModal({ type: 'new' })}>+ ยื่นคำร้องใหม่</button>
      </div>
      <div className="grid-2">
        <section className="panel">
          <div className="panel-title"><div><h2>{selected.companyName}</h2><p>{selected.position} · {selected.id}</p></div><span className="badge">{statuses[selected.status].label}</span></div>
          <dl className="details"><dt>นักศึกษา</dt><dd>{selected.studentName} ({selected.studentId})</dd><dt>สาขาวิชา</dt><dd>{selected.major}</dd><dt>ช่วงฝึกงาน</dt><dd>{selected.startDate} ถึง {selected.endDate}</dd><dt>อาจารย์นิเทศก์</dt><dd>{selected.advisorName || 'ยังไม่จัดสรร'}</dd></dl>
          <div className="actions">
            {selected.docs.request.created && <button onClick={() => setModal({ type: 'document', document: 'request' })}>หนังสือขออนุเคราะห์</button>}
            {selected.docs.referral.created && <button onClick={() => setModal({ type: 'document', document: 'referral' })}>หนังสือส่งตัว</button>}
            {selected.status === 'evaluated' && (
              <button className="primary" onClick={() => {
                updateRequest(selected.id, r => ({ ...r, status: 'completed', finalReport: { title: 'รายงานสรุปการฝึกงาน', submittedAt: new Date().toISOString() } }));
                notify('ส่งรายงานสรุปและปิดจบการฝึกงานแล้ว');
              }}>ส่งรายงานสรุปขั้นตอนสุดท้าย</button>
            )}
          </div>
        </section>

        <section className="panel">
          <h2>ผลการประเมิน</h2>
          <div className="evaluation"><div><span>อาจารย์นิเทศก์</span><strong>{selected.advisorEval ? `${selected.advisorEval.score}/100` : 'รอประเมิน'}</strong></div><div><span>สถานประกอบการ</span><strong>{selected.companyEval ? `${selected.companyEval.score}/100` : 'รอประเมิน'}</strong></div></div>
        </section>
      </div>

      <section className="panel document-section">
        <div className="panel-title">
          <div><h2>แบบฟอร์มเล่มบันทึกการฝึกงาน</h2><p>ดาวน์โหลดแบบฟอร์มไปกรอกและรวบรวมลายเซ็นในเล่มจริง จากนั้นนำเล่มให้เจ้าหน้าที่ตรวจและบันทึกผลในระบบ</p></div>
          <div className="actions"><button className="primary" onClick={() => setModal({ type: 'book-template' })}>ดาวน์โหลดแบบฟอร์ม / พิมพ์เป็น PDF</button></div>
        </div>
        <div className={`book-review-status ${selected.bookAssessment ? selected.bookAssessment.result : 'not-reviewed'}`}>
          <strong>{selected.bookAssessment ? (selected.bookAssessment.result === 'approved' ? 'ผลตรวจเล่ม: ผ่าน' : 'ผลตรวจเล่ม: ต้องแก้ไข') : 'ผลตรวจเล่ม: ยังไม่มีการประเมิน'}</strong>
          {selected.bookAssessment && <p>{selected.bookAssessment.comment || 'ไม่มีข้อเสนอแนะเพิ่มเติม'} · ผู้ประเมิน {selected.bookAssessment.assessedBy} · {selected.bookAssessment.assessedAt}</p>}
        </div>
      </section>
    </>
  );
}

function BookTemplateModal({ request, close }) {
  return (
    <div className="modal template-modal">
      <div className="print-actions no-print"><div><h2>แบบฟอร์มเล่มบันทึกการฝึกงาน</h2><p>เลือก “Save as PDF” ในหน้าต่างพิมพ์เพื่อดาวน์โหลดเป็นไฟล์ PDF</p></div><div className="actions"><button onClick={close}>ปิด</button><button className="primary" onClick={() => window.print()}>พิมพ์ / บันทึก PDF</button></div></div>
      <div className="book-template">
        <section className="template-cover">
          <h1>เล่มบันทึกการฝึกงาน</h1>
          <h2>แบบบันทึกการปฏิบัติงานและการรับรอง</h2>
          <div className="cover-fields">
            <p>ชื่อนักศึกษา: {request.studentName}</p>
            <p>รหัสนักศึกษา: {request.studentId}</p>
            <p>สาขาวิชา: {request.major}</p>
            <p>สถานประกอบการ: {request.companyName}</p>
            <p>ตำแหน่ง: {request.position}</p>
            <p>ระยะเวลาฝึกงาน: {request.startDate} ถึง {request.endDate}</p>
          </div>
          <div className="cover-approval">ลงชื่อผู้รับรองเล่ม<br/><br/>พี่เลี้ยง ____________________ &nbsp; อาจารย์นิเทศก์ ____________________</div>
        </section>
        {Array.from({ length: 5 }, (_, index) => (
          <section className="template-daily-page" key={index}>
            <h2>บันทึกการปฏิบัติงานประจำวัน</h2>
            <div className="template-meta"><span>วันที่ ____________________</span><span>เวลา ____________________</span></div>
            <div className="template-writing"><strong>งานที่ปฏิบัติ / รายละเอียด</strong>{Array.from({ length: 5 }, (_, line) => <i key={line} />)}</div>
            <div className="template-writing"><strong>ความรู้หรือทักษะที่ได้รับ / ปัญหาและการแก้ไข</strong>{Array.from({ length: 4 }, (_, line) => <i key={line} />)}</div>
            <div className="template-writing"><strong>ข้อคิดเห็นจากพี่เลี้ยง</strong>{Array.from({ length: 2 }, (_, line) => <i key={line} />)}</div>
            <div className="template-signatures">
              <span>นักศึกษา<br/>ลงชื่อ ____________________<br/>วันที่ __________</span>
              <span>พี่เลี้ยง<br/>ลงชื่อ ____________________<br/>วันที่ __________</span>
              <span>อาจารย์นิเทศก์<br/>ลงชื่อ ____________________<br/>วันที่ __________</span>
              <span>ผู้รับรองอื่น (ถ้ามี)<br/>ลงชื่อ ____________________<br/>วันที่ __________</span>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function BookReviewModal({ request, updateRequest, close, notify }) {
  const submit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    updateRequest(request.id, r => ({
      ...r,
      bookAssessment: {
        result: data.get('result'),
        comment: data.get('comment').trim(),
        assessedBy: data.get('assessedBy').trim(),
        assessedAt: new Date().toLocaleString('th-TH')
      }
    }));
    close();
    notify('บันทึกผลตรวจเล่มบันทึกการฝึกงานแล้ว');
  };
  return (
    <form className="modal" onSubmit={submit}>
      <h2>บันทึกผลตรวจเล่มบันทึกการฝึกงาน</h2>
      <p>{request.studentName} ({request.studentId}) · {request.companyName}</p>
      <div className="form-grid">
        <label>ผลการตรวจ
          <select required name="result" defaultValue={request.bookAssessment?.result || ''}>
            <option value="" disabled>เลือกผลการตรวจ</option>
            <option value="approved">ผ่าน</option>
            <option value="revision_required">ต้องแก้ไข / นำส่งใหม่</option>
          </select>
        </label>
        <label>ผู้ประเมิน<input required name="assessedBy" defaultValue={request.bookAssessment?.assessedBy || 'เจ้าหน้าที่ภาควิชา'} /></label>
        <label className="wide">ข้อเสนอแนะ / รายการที่ต้องแก้ไข<textarea name="comment" rows="4" defaultValue={request.bookAssessment?.comment || ''} /></label>
      </div>
      <div className="actions"><button type="button" onClick={close}>ยกเลิก</button><button type="submit" className="primary">บันทึกผลตรวจ</button></div>
    </form>
  );
}

function NewRequestModal({ state, setState, close, notify }) {
  const submit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const number = state.requests.length + 1;
    const id = `REQ-2026-${String(number).padStart(3, '0')}`;
    const request = {
      id,
      studentId: data.get('studentId'),
      studentName: data.get('studentName'),
      major: 'วิศวกรรมซอฟต์แวร์',
      companyName: data.get('company'),
      position: data.get('position'),
      startDate: data.get('start'),
      endDate: data.get('end'),
      status: 'draft_submitted',
      advisorName: '',
      visitSchedule: null,
      advisorEval: null,
      companyEval: null,
      finalReport: null,
      docs: {
        request: { no: `อว 0603/ว.${400 + number}`, created: false, signed: false },
        referral: { no: `อว 0603/ว.${500 + number}`, created: false, signed: false },
        visit: { no: `อว 0603/ว.${600 + number}`, created: false, signed: false }
      },
      bookAssessment: null
    };
    setState(prev => ({ ...prev, requests: [request, ...prev.requests], selectedId: id }));
    close();
    notify(`ยื่นคำร้อง ${id} สำเร็จ`);
  };
  return (
    <form className="modal" onSubmit={submit}>
      <h2>ยื่นคำร้องขอฝึกงานใหม่</h2>
      <div className="form-grid">
        <label>ชื่อ-นามสกุลนักศึกษา<input required name="studentName" defaultValue="นางสาวกัญญาณัฐ ใจมั่น" /></label>
        <label>รหัสนักศึกษา<input required name="studentId" defaultValue="65010199" /></label>
        <label className="wide">ชื่อบริษัท<input required name="company" defaultValue="บริษัท เน็กซ์เจ็น ดิจิทัล จำกัด" /></label>
        <label className="wide">ตำแหน่งฝึกงาน<input required name="position" defaultValue="UX/UI Designer Intern" /></label>
        <label>วันเริ่มฝึกงาน<input required name="start" type="date" defaultValue="2026-05-01" /></label>
        <label>วันสิ้นสุด<input required name="end" type="date" defaultValue="2026-07-31" /></label>
      </div>
      <div className="actions"><button type="button" onClick={close}>ยกเลิก</button><button type="submit" className="primary">ส่งคำร้อง</button></div>
    </form>
  );
}

function DocumentModal({ request, type, close }) {
  const doc = type === 'request' ? request.docs.request : request.docs.referral;
  const title = type === 'request' ? 'หนังสือขอความอนุเคราะห์รับนักศึกษาฝึกงาน' : 'หนังสือส่งตัวนักศึกษาเข้ารับการฝึกงาน';
  return (
    <div className="modal document-modal">
      <div className="print-actions no-print"><h2>{title}</h2><button onClick={close}>ปิด</button></div>
      <div className="official-document"><header><strong>คณะวิศวกรรมศาสตร์และเทคโนโลยี</strong><span>ที่ {doc.no}</span></header><h3>{title}</h3><p>เรียน ผู้จัดการฝ่ายทรัพยากรบุคคล {request.companyName}</p><p>ด้วยภาควิชา{request.major} ขอส่งนักศึกษา <b>{request.studentName}</b> รหัส {request.studentId} เข้ารับการฝึกงาน ตำแหน่ง {request.position} ระหว่างวันที่ {request.startDate} ถึง {request.endDate}</p><p>จึงเรียนมาเพื่อโปรดพิจารณาให้ความอนุเคราะห์</p><div className="official-sign"><span>{doc.signed ? 'ลงนามดิจิทัลแล้ว' : '(รอลงนาม)'}</span><strong>หัวหน้าภาควิชา{request.major}</strong></div></div>
    </div>
  );
}

function StaffView({ state, selected, selectRequest, updateRequest, setModal, notify }) {
  const generate = (request, type) => {
    updateRequest(request.id, r => ({
      ...r,
      status: type === 'request' ? 'req_pending_sign' : type === 'referral' ? 'ref_pending_sign' : 'visit_ready',
      docs: { ...r.docs, [type]: { ...r.docs[type], created: true } }
    }));
    notify('สร้างเอกสารและส่งงานให้ผู้ที่เกี่ยวข้องแล้ว');
  };

  return (
    <section className="panel">
      <div className="panel-title"><div><h2>รายการคำร้องนักศึกษาทั้งหมด</h2><p>ตรวจคำร้อง สร้างหนังสือ และบันทึกผลหลังตรวจเล่มฉบับกระดาษที่นักศึกษานำส่ง</p></div></div>
      <div className="table-wrap"><table><thead><tr><th>รหัส</th><th>นักศึกษา</th><th>บริษัท</th><th>สถานะฝึกงาน</th><th>ผลตรวจเล่ม</th><th>การดำเนินการ</th></tr></thead><tbody>
        {state.requests.map(r => (
          <tr key={r.id} className={r.id === selected.id ? 'selected-row' : ''}>
            <td>{r.id}</td><td><button className="link" onClick={() => selectRequest(r.id)}>{r.studentName}</button></td><td>{r.companyName}</td><td><span className="badge">{statuses[r.status].label}</span></td>
            <td>{r.bookAssessment ? <span className={`review-result ${r.bookAssessment.result}`}>{r.bookAssessment.result === 'approved' ? 'ผ่าน' : 'ต้องแก้ไข'}</span> : <span className="muted">ยังไม่ตรวจ</span>}</td>
            <td><div className="staff-actions">
              {r.status === 'draft_submitted' ? <button onClick={() => generate(r, 'request')}>สร้างหนังสือขออนุเคราะห์</button> : r.status === 'company_accepted' ? <button onClick={() => generate(r, 'referral')}>ออกหนังสือส่งตัว</button> : r.status === 'visit_pending_doc' ? <button onClick={() => generate(r, 'visit')}>ออกหนังสือเข้านิเทศ</button> : null}
              <button onClick={() => setModal({ type: 'book-review', requestId: r.id })}>{r.bookAssessment ? 'แก้ไขผลตรวจเล่ม' : 'บันทึกผลตรวจเล่ม'}</button>
            </div></td>
          </tr>
        ))}
      </tbody></table></div>
    </section>
  );
}

function HeadView({ state, updateRequest, notify }) {
  const pending = state.requests.filter(r => r.status === 'req_pending_sign' || r.status === 'ref_pending_sign');
  const sign = r => {
    const requestType = r.status === 'req_pending_sign' ? 'request' : 'referral';
    updateRequest(r.id, item => ({
      ...item,
      status: requestType === 'request' ? 'req_signed' : 'ref_signed',
      docs: { ...item.docs, [requestType]: { ...item.docs[requestType], signed: true } }
    }));
    notify(`ลงนามเอกสาร ${r.id} เรียบร้อย`);
  };
  return (
    <section className="panel">
      <div className="panel-title"><div><h2>เอกสารรอลงนามดิจิทัล</h2><p>ตรวจเอกสารและลงนามจากส่วนนี้เท่านั้น</p></div></div>
      {pending.length === 0 ? <div className="empty">ไม่มีเอกสารค้างรอลงนาม</div> : <div className="card-grid">{pending.map(r => <article className="mini-card" key={r.id}><span className="muted">{r.id}</span><h3>{r.status === 'req_pending_sign' ? 'หนังสือขออนุเคราะห์' : 'หนังสือส่งตัว'}</h3><p>{r.studentName} · {r.companyName}</p><button className="primary" onClick={() => sign(r)}>ลงนามดิจิทัล</button></article>)}</div>}
    </section>
  );
}

function AdvisorView({ state, updateRequest, notify }) {
  const claim = r => {
    updateRequest(r.id, item => ({ ...item, advisorName: 'ผศ.ดร.วิภาดา แสงสว่าง', status: 'advisor_assigned' }));
    notify(`เลือกนิเทศ ${r.studentName} แล้ว`);
  };
  const schedule = r => {
    updateRequest(r.id, item => ({ ...item, visitSchedule: { mode: 'Online', date: '2026-06-20', time: '14:00', place: 'Google Meet' }, status: 'visit_pending_doc' }));
    notify('บันทึกนัดหมายและส่งต่อเพื่อออกหนังสือเข้านิเทศ');
  };
  const evaluate = r => {
    updateRequest(r.id, item => ({
      ...item,
      advisorEval: { score: 90, comment: 'มีความรับผิดชอบดีและปรับตัวเข้ากับทีมได้เร็ว', evaluatedAt: new Date().toLocaleString('th-TH') },
      status: item.companyEval ? 'evaluated' : item.status
    }));
    notify('บันทึกผลการประเมินนิเทศแล้ว');
  };
  const items = state.requests.filter(r => ['ref_signed', 'advisor_assigned', 'visit_pending_doc', 'visit_ready', 'evaluated', 'completed'].includes(r.status));
  return (
    <section className="panel">
      <div className="panel-title"><div><h2>รายชื่อนักศึกษาและบริษัทสำหรับนิเทศ</h2><p>เลือกอาจารย์ เลื่อนสถานะนัดหมาย และประเมินผลการนิเทศ</p></div></div>
      {items.length === 0 ? <div className="empty">ยังไม่มีรายการที่พร้อมนิเทศ</div> : <div className="card-grid">{items.map(r => <article className="mini-card" key={r.id}><div className="card-head"><div><h3>{r.companyName}</h3><p>{r.studentName} ({r.studentId})</p></div><span className="badge">{statuses[r.status].label}</span></div><p>อาจารย์: {r.advisorName || 'ยังไม่มีอาจารย์เลือก'}</p>{r.visitSchedule && <p>นัดหมาย: {r.visitSchedule.date} {r.visitSchedule.time}</p>}<div className="actions">{r.status === 'ref_signed' && <button onClick={() => claim(r)}>เลือกนิเทศ</button>}{r.status === 'advisor_assigned' && <button onClick={() => schedule(r)}>นัดหมาย</button>}{r.status === 'visit_ready' && !r.advisorEval && <button className="primary" onClick={() => evaluate(r)}>บันทึกผลประเมิน</button>}{r.advisorEval && <span className="muted">ประเมินแล้ว {r.advisorEval.score}/100</span>}</div></article>)}</div>}
    </section>
  );
}

function CompanyModal({ state, updateRequest, close, notify }) {
  const accept = r => {
    updateRequest(r.id, item => ({ ...item, status: 'company_accepted' }));
    notify(`บริษัทตอบรับ ${r.studentName} แล้ว`);
  };
  const evaluate = r => {
    updateRequest(r.id, item => ({
      ...item,
      companyEval: { score: 94, comment: 'ทำงานร่วมทีมได้ดี เรียนรู้ไวและส่งมอบตรงเวลา', evaluatedAt: new Date().toLocaleString('th-TH') },
      status: item.advisorEval ? 'evaluated' : item.status
    }));
    notify(`บันทึกผลประเมินของบริษัทสำหรับ ${r.studentName}`);
  };
  return (
    <section className="modal company-modal">
      <div className="panel-title"><div><h2>Company Portal</h2><p>หน้าจำลองสำหรับสถานประกอบการ</p></div><button onClick={close}>ปิด</button></div>
      <div className="company-list">{state.requests.map(r => <article key={r.id}><div><strong>{r.studentName}</strong><p>{r.companyName} · {r.position}</p></div><div className="actions">{r.status === 'req_signed' && <button className="primary" onClick={() => accept(r)}>ตอบรับนักศึกษา</button>}{['visit_ready', 'evaluated'].includes(r.status) && !r.companyEval && <button onClick={() => evaluate(r)}>ประเมินนักศึกษา</button>}{r.companyEval && <span className="muted">ประเมินแล้ว {r.companyEval.score}/100</span>}</div></article>)}</div>
    </section>
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('ไม่พบ root element สำหรับแสดง React application');
}

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
