// Renders the one open dialog. Each dialog type maps to a component; props come from ui.open(type, props).
import { useUi } from '../store/UiContext.jsx';
import RequestDialog from './RequestDialog.jsx';
import IssueDialog from './IssueDialog.jsx';
import HeadSignDialog from './HeadSignDialog.jsx';
import GradeDialog from './GradeDialog.jsx';
import { AcceptanceDialog, CompanyEvalDialog } from './UploadDialogs.jsx';
import { AdvisorEvalDialog, ScheduleDialog } from './AdvisorDialogs.jsx';
import { DetailDialog, DocDialog, LogbookDialog, SettingsDialog } from './OtherDialogs.jsx';

const DIALOGS = { request: RequestDialog, issue: IssueDialog, headSign: HeadSignDialog, grade: GradeDialog, acceptance: AcceptanceDialog, companyEval: CompanyEvalDialog,
  schedule: ScheduleDialog, advisorEval: AdvisorEvalDialog, logbook: LogbookDialog, detail: DetailDialog, settings: SettingsDialog, doc: DocDialog };

export default function DialogHost() {
  const { dialog } = useUi();
  if (!dialog) return null;
  const C = DIALOGS[dialog.type];
  return C ? <C key={dialog.type + JSON.stringify(dialog.props)} {...dialog.props} /> : null;
}
