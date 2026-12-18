// Advisor: claim companies (step 6), schedule visits (7), evaluate students (8). Works per company.
import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { addLog, advScore, companyGroups } from '../lib/domain.js';
import { thDate } from '../lib/utils.js';
import { Btn, Empty } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

const Chip = ({ g }) => (!g.c?.visit ? <span className="badge bg-amber">รอนัดหมายนิเทศ</span>
  : g.list.every((r) => r.advEval) ? <span className="badge bg-emerald">นิเทศและประเมินแล้ว</span> : <span className="badge bg-blue">นัดหมายแล้ว</span>);

const Students = ({ g }) => <ul>{g.list.map((r) => <li key={r.id}>{r.name} <span className="mut">({r.sid})</span> {r.position} {r.advEval && <span className="badge bg-emerald">{advScore(r)}/40</span>}</li>)}</ul>;

export default function AdvisorView() {
  const { reqs, comps, cfg, saveReq, saveComp } = useData();
  const ui = useUi();
  const n = ui.name;
  const groups = companyGroups(reqs, comps);
  const mine = groups.filter((g) => n && g.c?.advisor === n);
  const pool = groups.filter((g) => !g.c?.advisor);
  const others = groups.filter((g) => g.c?.advisor && g.c.advisor !== n);
  const nStudents = mine.reduce((a, g) => a + g.list.length, 0);

  const claim = (g) => {
    for (const r of g.list) { const x = structuredClone(r); addLog(x, 6, ui.actor, `อาจารย์ ${n} รับเป็นอาจารย์นิเทศก์`); saveReq(x); }
    saveComp({ ...(g.c || {}), id: g.key, name: g.name, advisor: n, claimed: Date.now() });
    ui.setAdvTab('my'); ui.toast(`รับดูแล ${g.name} แล้ว`);
  };

  return (
    <>
      <div className="hero">
        <div>
          <span className="badge" style={{ background: 'rgba(255,255,255,.12)', color: '#bfdbfe' }}>ระบบนิเทศงานนักศึกษา{cfg.term ? ' • ภาคการศึกษา ' + cfg.term : ''}</span>
          <h2 style={{ marginTop: 8 }}>{n ? 'สวัสดีครับ, ' + n : 'อาจารย์นิเทศก์'}</h2>
          <p>เลือกบริษัทที่ยังไม่มีอาจารย์ดูแล นัดหมายวันนิเทศ ออกหนังสือ และประเมินผลได้ในที่เดียว</p>
          {!n && <input placeholder="พิมพ์ชื่ออาจารย์เพื่อเริ่มใช้งาน" aria-label="ชื่ออาจารย์" onBlur={(e) => e.target.value.trim() && ui.setName(e.target.value.trim())} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} />}
        </div>
        <div className="stats">
          <div>บริษัทในความดูแล<b>{mine.length}</b>นักศึกษา {nStudents} คน</div>
          <div>รอนัดหมายนิเทศ<b style={{ color: '#fcd34d' }}>{mine.filter((g) => !g.c.visit).length}</b>แห่ง</div>
          <div>นิเทศและประเมินแล้ว<b style={{ color: '#6ee7b7' }}>{mine.filter((g) => g.list.every((r) => r.advEval)).length}</b>แห่ง</div>
        </div>
      </div>
      <div className="tabs">
        <button type="button" aria-pressed={ui.advTab === 'my'} onClick={() => ui.setAdvTab('my')}><Icon name="building-2" />บริษัทในความดูแล ({mine.length})</button>
        <button type="button" aria-pressed={ui.advTab === 'pool'} onClick={() => ui.setAdvTab('pool')}><Icon name="list-plus" />บริษัทที่ยังไม่มีอาจารย์ ({pool.length})</button>
      </div>
      {ui.advTab === 'my' ? (mine.length ? <div className="cards">{mine.map((g) => (
        <div className="card" key={g.key}>
          <div className="row" style={{ alignItems: 'flex-start' }}><div><h3>{g.name}</h3><div className="mut small">{g.list.length} คน</div></div><Chip g={g} /></div>
          {g.c.visit && <div className="small">นิเทศ{g.c.visit.mode} {thDate(g.c.visit.date)} · {g.c.visit.time}{g.c.visit.where ? ' · ' + g.c.visit.where : ''}</div>}
          <Students g={g} />
          <div className="act">
            <Btn small kind={g.c.visit ? undefined : 'blue'} icon="calendar-plus" onClick={() => ui.open('schedule', { companyKey: g.key })}>{g.c.visit ? 'แก้ไขนัดหมาย' : 'นัดหมายและออกหนังสือ'}</Btn>
            {g.c.visit && <><Btn small icon="file-text" onClick={() => ui.open('doc', { visitKey: g.key })}>หนังสือขอนิเทศ</Btn><Btn small kind="emerald" icon="clipboard-check" onClick={() => ui.open('advisorEval', { companyKey: g.key })}>ประเมินการนิเทศ</Btn></>}
          </div>
        </div>))}</div> : <Empty>{n ? 'ยังไม่มีบริษัทในความดูแล เลือกได้ที่แท็บ "บริษัทที่ยังไม่มีอาจารย์"' : 'พิมพ์ชื่ออาจารย์ด้านบนก่อน'}</Empty>)
        : (pool.length ? <>
          <div className="panel small" style={{ background: 'var(--blueS)', borderColor: 'transparent' }}><b>ขั้นตอนที่ 6:</b> อาจารย์เลือกบริษัทที่ต้องการเป็นที่ปรึกษาและเข้านิเทศ นักศึกษาทุกคนในบริษัทเดียวกันจะอยู่ในความดูแลของอาจารย์ท่านเดียว</div>
          <div className="cards">{pool.map((g) => <div className="card" key={g.key}><h3>{g.name}</h3><Students g={g} /><div className="act"><Btn small kind="blue" icon="hand" disabled={!n} onClick={() => claim(g)}>รับเป็นอาจารย์ที่ปรึกษา</Btn></div></div>)}</div>
        </> : <Empty>ไม่มีบริษัทที่รออาจารย์ดูแล</Empty>)}
      {others.length > 0 && <details className="panel"><summary className="small" style={{ cursor: 'pointer', minHeight: 36 }}>บริษัทที่อาจารย์ท่านอื่นดูแล ({others.length})</summary><ul className="small">{others.map((g) => <li key={g.key}>{g.name} · {g.c.advisor}</li>)}</ul></details>}
    </>
  );
}
