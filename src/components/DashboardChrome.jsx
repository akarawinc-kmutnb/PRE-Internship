const roleOptions = [
  ['student', 'นักศึกษา'],
  ['staff', 'เจ้าหน้าที่ภาค'],
  ['head', 'หัวหน้าภาค'],
  ['advisor', 'อาจารย์นิเทศก์']
];

export function AppHeader({ activeRole, onRoleChange, onCompany, onReset }) {
  return (
    <header className="topbar">
      <a className="brand" href="#top" aria-label="ระบบฝึกงานออนไลน์ หน้าหลัก">
        <span className="brand-icon" aria-hidden="true">ก</span>
        <span><strong>ระบบฝึกงานออนไลน์</strong><small>จัดการคำร้องและติดตามการฝึกงาน</small></span>
      </a>
      <nav className="roles" aria-label="เลือกพื้นที่ทำงาน">
        {roleOptions.map(([role, label]) => (
          <button
            key={role}
            className={activeRole === role ? 'active' : ''}
            aria-current={activeRole === role ? 'page' : undefined}
            onClick={() => onRoleChange(role)}
          >
            {label}
          </button>
        ))}
        <button className="company" onClick={onCompany}>สถานประกอบการ</button>
        <button className="reset" onClick={onReset}>รีเซ็ตข้อมูล</button>
      </nav>
    </header>
  );
}

export function DashboardBanner({ activeRole, title, roleLabel, requests }) {
  const metricsByRole = {
    student: [
      ['คำร้องของฉัน', requests.length],
      ['กำลังดำเนินการ', requests.filter(request => request.status !== 'completed').length],
      ['รอผลตรวจเล่ม', requests.filter(request => !request.bookAssessment).length]
    ],
    staff: [
      ['คำร้องทั้งหมด', requests.length],
      ['งานเอกสารค้าง', requests.filter(request => ['draft_submitted', 'company_accepted', 'visit_pending_doc'].includes(request.status)).length],
      ['เล่มรอตรวจ', requests.filter(request => !request.bookAssessment).length]
    ],
    head: [
      ['รอลงนามทั้งหมด', requests.filter(request => ['req_pending_sign', 'ref_pending_sign'].includes(request.status)).length],
      ['หนังสือขอความอนุเคราะห์', requests.filter(request => request.status === 'req_pending_sign').length],
      ['หนังสือส่งตัว', requests.filter(request => request.status === 'ref_pending_sign').length]
    ],
    advisor: [
      ['นักศึกษาในคิว', requests.filter(request => ['ref_signed', 'advisor_assigned', 'visit_pending_doc', 'visit_ready'].includes(request.status)).length],
      ['รอรับนิเทศ', requests.filter(request => request.status === 'ref_signed').length],
      ['รอประเมิน', requests.filter(request => request.status === 'visit_ready' && !request.advisorEval).length]
    ]
  };
  const metrics = metricsByRole[activeRole] || metricsByRole.student;

  return (
    <section className="hero">
      <div>
        <span className="eyebrow">{roleLabel}</span>
        <h1>{title}</h1>
      </div>
      <div className="kpis" aria-label="สรุปงานตามบทบาท">
        {metrics.map(([label, count]) => <div key={label}><strong>{count}</strong><span>{label}</span></div>)}
      </div>
    </section>
  );
}

export function WorkflowTracker({ selected, phases, statuses }) {
  if (!selected) return null;
  const status = statuses[selected.status];
  if (!status) return null;

  return (
    <section className="panel workflow" aria-label="ความคืบหน้าการฝึกงาน">
      <div className="panel-title">
        <div>
          <h2>ขั้นตอนการฝึกงาน</h2>
          <p>{selected.studentName} · {status.label}</p>
        </div>
        <span className="request-number">{selected.id}</span>
      </div>
      <ol className="phase-grid">
        {phases.map(([title, name], index) => {
          const phase = index + 1;
          const state = phase < status.phase ? 'done' : phase === status.phase ? 'active' : 'upcoming';
          return (
            <li className={`phase ${state}`} key={title}>
              <span className="phase-marker">{state === 'done' ? '✓' : phase}</span>
              <span className="phase-copy"><strong>{title}</strong><span>{name}</span></span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
