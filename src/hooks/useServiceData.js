import { useCallback, useEffect, useState } from 'react';

/** `load` must be stable (a module-level function). Old data stays while new params load. */
export function useServiceData(load, params = {}) {
  const [version, setVersion] = useState(0);
  const paramsKey = JSON.stringify(params);
  const key = `${version}:${paramsKey}`;
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let active = true;
    load(JSON.parse(paramsKey)).then(
      (data) => active && setResult({ key, data, error: null }),
      (error) => {
        if (!active) return;
        // LoadError's Retry button loads again.
        if (error && typeof error === 'object') error.retry = () => setVersion((v) => v + 1);
        setResult((current) => ({ key, data: current.data, error }));
      },
    );
    return () => {
      active = false;
    };
  }, [load, key, paramsKey]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { data: result.data, loading: result.key !== key, error: result.error, reload };
}
