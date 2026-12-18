import { useData } from '../store/DataContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { companyGroups } from '../lib/domain.js';
import { HEAD_TODO, STAFF_TODO, STUDENT_TODO } from '../lib/constants.js';

/** Number of items waiting for each role (shown on the role switcher). */
export function usePending() {
  const { reqs, comps } = useData();
  const { sid, name } = useUi();
  const all = [...reqs.values()];
  return {
    staff: all.filter((r) => STAFF_TODO.includes(r.status)).length,
    head: all.filter((r) => HEAD_TODO.includes(r.status)).length,
    student: sid ? all.filter((r) => r.sid === sid && STUDENT_TODO.includes(r.status)).length : 0,
    advisor: name ? companyGroups(reqs, comps).filter((g) => g.c?.advisor === name && (!g.c.visit || g.list.some((r) => !r.advEval))).length : 0,
  };
}
