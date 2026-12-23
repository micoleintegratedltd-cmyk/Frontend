import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'askmico_signup';

function read() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {};
  }
}

export function useSignupDraft() {
  const [draft, setDraft] = useState(read);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  }, [draft]);

  const update = useCallback((changes) => setDraft((current) => ({ ...current, ...changes })), []);
  const clear = useCallback(() => setDraft({}), []);

  return { draft, update, clear };
}
