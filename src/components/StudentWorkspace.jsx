export function StudentWorkspace({ state, selected, statuses, selectRequest, updateRequest, setModal, notify }) {
  return (
    <div className="workspace">
      <section className="request-switcher panel">
        <div className="section-heading">
          <div><h2>คำร้องของฉัน</h2><p>เลือกคำร้องเพื่อติดตามเอกสารและผลการฝึกงาน</p></div>
          <button className="primary" onClick={() => setModal({ type: 'new' })}>ยื่นคำร้องใหม่</button>
        </div>
        <div className="request-tabs" role="tablist" aria-label="คำร้องนักศึกษา">
          {state.requests.map(request => (
            <button
              key={request.id}
              role="tab"
              aria-selected={request.id === selected.id}
              className={request.id === selected.id ? 'active' : ''}
              onClick={() => selectRequest(request.id)}
            >
              <strong>{request.studentName}</strong><small>{request.id}</small>
            </button>
          ))}
        </div>
      </section>

      <div className="student-overview">
        <section className="panel request-summary">
          <div className="section-heading">
            <div><span className="eyebrow dark">สถานประกอบการ</span><h2>{selected.companyName}</h2><p>{selected.position}</p></div>
            <span className="badge">{statuses[selected.status].label}</span>
          </div>
          <dl className="details">
            <dt>นักศึกษา</dt><dd>{selected.studentName} ({selected.studentId})</dd>
            <dt>สาขาวิชา</dt><dd>{selected.major}</dd>
            <dt>ช่วงฝึกงาน</dt><dd>{selected.startDate} – {selected.endDate}</dd>
            <dt>อาจารย์นิเทศก์</dt><dd>{selected.advisorName || 'รอจัดสรร'}</dd>
          </dl>
          {selected.visitSchedule && (
            <div className="notice">
              <strong>นัดหมายเข้านิเทศ</strong>
              <span>{selected.visitSchedule.date} · {selected.visitSchedule.time} · {selected.visitSchedule.mode}</span>
              <span>{selected.visitSchedule.place}</span>
            </div>
          )}
          <div className="actions">
            {selected.docs.request.created && <button onClick={() => setModal({ type: 'document', document: 'request' })}>ดูหนังสือขอความอนุเคราะห์</button>}
            {selected.docs.referral.created && <button onClick={() => setModal({ type: 'document', document: 'referral' })}>ดูหนังสือส่งตัว</button>}
            {selected.status === 'evaluated' && (
              <button className="primary" onClick={() => {
                updateRequest(selected.id, request => ({
                  ...request,
                  status: 'completed',
                  finalReport: { title: 'รายงานสรุปการฝึกงาน', submittedAt: new Date().toISOString() }
                }));
                notify('ส่งรายงานสรุปและปิดจบการฝึกงานแล้ว');
              }}>ส่งรายงานสรุป</button>
            )}
          </div>
        </section>

        <section className="panel evaluation-panel">
          <div className="section-heading"><div><h2>ผลประเมิน</h2><p>ตรวจสอบผลจากผู้ประเมิน</p></div></div>
          <div className="evaluation">
            <div><span>อาจารย์นิเทศก์</span><strong>{selected.advisorEval ? `${selected.advisorEval.score}/100` : 'รอประเมิน'}</strong></div>
            <div><span>สถานประกอบการ</span><strong>{selected.companyEval ? `${selected.companyEval.score}/100` : 'รอประเมิน'}</strong></div>
          </div>
        </section>
      </div>

      <BookletPanel selected={selected} setModal={setModal} />
    </div>
  );
}

function BookletPanel({ selected, setModal }) {
  const assessment = selected.bookAssessment;
  return (
    <section className="panel booklet-panel">
      <div className="section-heading">
        <div>
          <span className="eyebrow dark">เอกสารฉบับกระดาษ</span>
          <h2>แบบฟอร์มเล่มบันทึกการฝึกงาน</h2>
          <p>พิมพ์แบบฟอร์ม กรอกข้อมูลและรวบรวมลายเซ็นในเล่มจริง แล้วนำส่งเจ้าหน้าที่ตรวจ</p>
        </div>
        <button className="primary" onClick={() => setModal({ type: 'book-template' })}>ดาวน์โหลด / พิมพ์แบบฟอร์ม</button>
      </div>
      <div className={`book-review-status ${assessment ? assessment.result : 'not-reviewed'}`}>
        <strong>{assessment ? (assessment.result === 'approved' ? 'ผลตรวจเล่ม: ผ่าน' : 'ผลตรวจเล่ม: ต้องแก้ไข') : 'ยังไม่มีผลตรวจเล่ม'}</strong>
        {assessment && <p>{assessment.comment || 'ไม่มีข้อเสนอแนะเพิ่มเติม'} · {assessment.assessedBy} · {assessment.assessedAt}</p>}
      </div>
    </section>
  );
}
