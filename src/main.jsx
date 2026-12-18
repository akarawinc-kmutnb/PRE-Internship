import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { DataProvider } from './store/DataContext.jsx';
import { UiProvider, useUi } from './store/UiContext.jsx';
import { drafts } from './store/drafts.js';
import './styles.css';

// Data errors surface as toasts, so the data layer sits inside the UI layer.
function WithData({ children }) {
  const { toast, authUser } = useUi();
  return <DataProvider onError={toast} authToken={authUser?.idToken}>{children}</DataProvider>;
}

function start(saved = {}) {
  if (saved.drafts) Object.assign(drafts, saved.drafts); // put back what someone was typing before a page update
  createRoot(document.getElementById('root')).render(<UiProvider initial={saved}><WithData><App /></WithData></UiProvider>);
}

const hot = window.claude?.hot;
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
