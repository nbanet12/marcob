import { useCallback, useEffect, useRef, useState } from 'react';

/** Server refreshes must not silently discard an administrator's unsaved draft. */
export function useAdminDraft(source) {
  const initial = source || {};
  const [draft, setDraft] = useState(initial);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial));
  const [incoming, setIncoming] = useState(null);
  const draftRef = useRef(draft);
  const baselineRef = useRef(baseline);
  draftRef.current = draft;
  baselineRef.current = baseline;
  const sourceKey = JSON.stringify(initial);

  useEffect(() => {
    const currentKey = JSON.stringify(draftRef.current);
    if (currentKey === baselineRef.current || currentKey === sourceKey) {
      setDraft(JSON.parse(sourceKey));
      setBaseline(sourceKey);
      setIncoming(null);
    } else if (sourceKey !== baselineRef.current) {
      setIncoming(JSON.parse(sourceKey));
    }
  }, [sourceKey]);

  const markSaved = useCallback((value) => {
    setDraft(value);
    setBaseline(JSON.stringify(value));
    setIncoming(null);
  }, []);
  const acceptRemote = () => markSaved(incoming || JSON.parse(sourceKey));
  return [draft, setDraft, {
    dirty: JSON.stringify(draft) !== baseline,
    remoteChanged: !!incoming,
    markSaved,
    acceptRemote,
  }];
}
