export function StaffWorkspace({ state, selected, statuses, selectRequest, updateRequest, setModal, notify }) {
  const generate = (request, type) => {
    updateRequest(request.id, current => ({
      ...current,
      status: type === 'request' ? 'req_pending_sign' : type === 'referral' ? 'ref_pending_sign' : 'visit_ready',
      docs: { ...current.docs, [type]: { ...current.docs[type], created: true } }
    }));
    notify('สร้างเอกสารและส่งต่อผู้ลงนามแล้ว');
  };

  const renderDocumentAction = request => {
    if (request.status === 'draft_submitted') {
      return <button onClick={() => generate(request, 'request')}>สร้างหนังสือขออนุเคราะห์</button>;
    }
    if (request.status === 'company_accepted') {
      return <button onClick={() => generate(request, 'referral')}>ออกหนังสือส่งตัว</button>;
    }
    if (request.status === 'visit_pending_doc') {
      return <button onClick={() => generate(request, 'visit')}>ออกหนังสือเข้านิเทศ</button>;
    }
    return null;
  };

  return (
    <section className="workspace panel">
      <div className="section-heading">
        <div><span className="eyebrow dark">งานเจ้าหน้าที่</span><h2>คิวคำร้องและตรวจเล่ม</h2><p>ตรวจคำร้อง สร้างหนังสือ และบันทึกผลหลังตรวจเล่มฉบับกระดาษที่นักศึกษานำส่ง</p></div>
      </div>
      <div className="staff-request-list">
        {state.requests.map(request => (
          <article className={`staff-request ${request.id === selected.id ? 'selected' : ''}`} key={request.id}>
            <div className="staff-request-heading">
              <div><span className="request-number">{request.id}</span><h3>{request.studentName}</h3><p>{request.studentId} · {request.companyName}</p></div>
              <span className="badge">{statuses[request.status].label}</span>
            </div>
            <div className="staff-request-meta">
              <span>ตำแหน่ง: {request.position}</span>
              <span>ผลตรวจเล่ม: {request.bookAssessment ? (request.bookAssessment.result === 'approved' ? 'ผ่าน' : 'ต้องแก้ไข') : 'ยังไม่ตรวจ'}</span>
            </div>
            <div className="staff-actions">
              <button onClick={() => selectRequest(request.id)}>{request.id === selected.id ? 'กำลังดูคำร้องนี้' : 'ดูความคืบหน้า'}</button>
              {renderDocumentAction(request)}
              <button className="primary" onClick={() => setModal({ type: 'book-review', requestId: request.id })}>
                {request.bookAssessment ? 'แก้ไขผลตรวจเล่ม' : 'บันทึกผลตรวจเล่ม'}
              </button>
            </div>
            {request.bookAssessment?.comment && <p className="review-note">ข้อเสนอแนะ: {request.bookAssessment.comment}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
