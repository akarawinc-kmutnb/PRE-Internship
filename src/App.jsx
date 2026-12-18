import { useData } from './store/DataContext.jsx';
import { useUi } from './store/UiContext.jsx';
import { needsHead } from './lib/domain.js';
import { Header, RoleBar, Toast } from './components/Layout.jsx';
import StaffView from './views/StaffView.jsx';
import HeadView from './views/HeadView.jsx';
import AdvisorView from './views/AdvisorView.jsx';
import StudentView from './views/StudentView.jsx';
import DialogHost from './dialogs/DialogHost.jsx';
import { EmailLogin } from './components/Layout.jsx';

const VIEWS = { staff: StaffView, head: HeadView, advisor: AdvisorView, student: StudentView };

export default function App() {
  const { cfg } = useData();
  const ui = useUi();
  const { role } = ui;
  if (!ui.isAuthenticated) return <EmailLogin />;
  const View = VIEWS[role === 'head' && !needsHead(cfg) ? 'staff' : role] || StaffView;
  return (
    <>
      <RoleBar />
      <Header />
      <main className="wrap"><View /></main>
      <DialogHost />
      <Toast />
    </>
  );
}
