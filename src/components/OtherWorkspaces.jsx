export function HeadWorkspace({ state, updateRequest, notify }) {
  const pending = state.requests.filter(request =>
    request.status === 'req_pending_sign' || request.status === 'ref_pending_sign'
  );
  const sign = request => {
    const type = request.status === 'req_pending_sign' ? 'request' : 'referral';
    updateRequest(request.id, current => ({
      ...current,
      status: type === 'request' ? 'req_signed' : 'ref_signed',
      docs: { ...current.docs, [type]: { ...current.docs[type], signed: true } }
    }));
    notify(`ลงนามเอกสาร ${request.id} เรียบร้อย`);
  };

  return (
    <section className="workspace panel">
      <div className="section-heading">
        <div><span className="eyebrow dark">งานหัวหน้าภาควิชา</span><h2>เอกสารรอลงนาม</h2><p>ตรวจเอกสารก่อนลงนาม หนังสือจะกลับไปยังขั้นตอนถัดไปโดยอัตโนมัติ</p></div>
      </div>
      {pending.length === 0 ? <div className="empty">ไม่มีเอกสารรอลงนาม</div> : (
        <div className="card-grid">
          {pending.map(request => {
            const type = request.status === 'req_pending_sign' ? 'request' : 'referral';
            const title = type === 'request' ? 'หนังสือขอความอนุเคราะห์' : 'หนังสือส่งตัว';
            return (
              <article className="mini-card" key={request.id}>
                <span className="request-number">{request.id} · {request.docs[type].no}</span>
                <h3>{title}</h3>
                <p>{request.studentName} · {request.companyName}</p>
                <button className="primary" onClick={() => sign(request)}>ตรวจและลงนาม</button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function AdvisorWorkspace({ state, statuses, updateRequest, notify }) {
  const claim = request => {
    updateRequest(request.id, current => ({
      ...current,
      advisorName: 'ผศ.ดร.วิภาดา แสงสว่าง',
      status: 'advisor_assigned'
    }));
    notify(`เลือกนิเทศ ${request.studentName} แล้ว`);
  };
  const schedule = request => {
    updateRequest(request.id, current => ({
      ...current,
      visitSchedule: { mode: 'Online', date: '2026-06-20', time: '14:00', place: 'Google Meet' },
      status: 'visit_pending_doc'
    }));
    notify('บันทึกนัดหมายและส่งต่อเพื่อออกหนังสือเข้านิเทศ');
  };
  const evaluate = request => {
    updateRequest(request.id, current => ({
      ...current,
      advisorEval: {
        score: 90,
        comment: 'มีความรับผิดชอบดีและปรับตัวเข้ากับทีมได้เร็ว',
        evaluatedAt: new Date().toLocaleString('th-TH')
      },
      status: current.companyEval ? 'evaluated' : current.status
    }));
    notify('บันทึกผลการประเมินนิเทศแล้ว');
  };
  const requests = state.requests.filter(request =>
    ['ref_signed', 'advisor_assigned', 'visit_pending_doc', 'visit_ready', 'evaluated', 'completed'].includes(request.status)
  );

  return (
    <section className="workspace panel">
      <div className="section-heading">
        <div><span className="eyebrow dark">งานอาจารย์นิเทศก์</span><h2>คิวนัดหมายและประเมิน</h2><p>เลือกนักศึกษาที่จะนิเทศ นัดหมาย แล้วบันทึกผลประเมิน</p></div>
      </div>
      {requests.length === 0 ? <div className="empty">ยังไม่มีนักศึกษาที่พร้อมรับการนิเทศ</div> : (
        <div className="card-grid">
          {requests.map(request => (
            <article className="mini-card" key={request.id}>
              <div className="card-head">
                <div><h3>{request.companyName}</h3><p>{request.studentName} ({request.studentId})</p></div>
                <span className="badge">{statuses[request.status].label}</span>
              </div>
              <p>อาจารย์นิเทศก์: {request.advisorName || 'ยังไม่มีผู้รับผิดชอบ'}</p>
              {request.visitSchedule && <p>นัดหมาย: {request.visitSchedule.date} · {request.visitSchedule.time} · {request.visitSchedule.mode}</p>}
              <div className="actions">
                {request.status === 'ref_signed' && <button onClick={() => claim(request)}>รับเป็นอาจารย์นิเทศ</button>}
                {request.status === 'advisor_assigned' && <button onClick={() => schedule(request)}>กำหนดวันนัดหมาย</button>}
                {request.status === 'visit_ready' && !request.advisorEval && <button className="primary" onClick={() => evaluate(request)}>บันทึกผลประเมิน</button>}
                {request.advisorEval && <span className="muted">ประเมินแล้ว {request.advisorEval.score}/100</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function CompanyPortal({ state, updateRequest, close, notify }) {
  const accept = request => {
    updateRequest(request.id, current => ({ ...current, status: 'company_accepted' }));
    notify(`บริษัทตอบรับ ${request.studentName} แล้ว`);
  };
  const evaluate = request => {
    updateRequest(request.id, current => ({
      ...current,
      companyEval: {
        score: 94,
        comment: 'ทำงานร่วมทีมได้ดี เรียนรู้ไวและส่งมอบตรงเวลา',
        evaluatedAt: new Date().toLocaleString('th-TH')
      },
      status: current.advisorEval ? 'evaluated' : current.status
    }));
    notify(`บันทึกผลประเมินของบริษัทสำหรับ ${request.studentName}`);
  };

  return (
    <section className="modal company-modal">
      <div className="section-heading">
        <div><h2>พื้นที่สถานประกอบการ</h2><p>ตอบรับนักศึกษาหรือบันทึกผลประเมินการฝึกงาน</p></div>
        <button onClick={close}>ปิด</button>
      </div>
      <div className="company-list">
        {state.requests.map(request => (
          <article key={request.id}>
            <div><strong>{request.studentName}</strong><p>{request.companyName} · {request.position}</p></div>
            <div className="actions">
              {request.status === 'req_signed' && <button className="primary" onClick={() => accept(request)}>ตอบรับนักศึกษา</button>}
              {['visit_ready', 'evaluated'].includes(request.status) && !request.companyEval && <button onClick={() => evaluate(request)}>ประเมินนักศึกษา</button>}
              {request.companyEval && <span className="muted">ประเมินแล้ว {request.companyEval.score}/100</span>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
