// Form drafts, kept outside React so a page update can put back what someone was typing.
import { useState } from 'react';
export const drafts = {};

/** Like useState for a whole form object, remembered under the dialog's key. */
export function useDraft(key, init) {
  const [v, setV] = useState(() => ({ ...init, ...(drafts[key] || {}) }));
  const set = (patch) => setV((old) => { const next = { ...old, ...(typeof patch === 'function' ? patch(old) : patch) }; drafts[key] = next; return next; });
  return [v, set];
}
