import { useEffect, useState } from 'react';
import { getAppConfig } from '@/services/configService';
import { AppConfigContext } from './appConfigContext';

/** Loads app-wide settings once and shares them through context. */
export default function AppConfigProvider({ children }) {
  const [state, setState] = useState({ config: null, loading: true, error: null });

  useEffect(() => {
    let active = true;

    getAppConfig()
      .then((config) => {
        if (active) setState({ config, loading: false, error: null });
      })
      .catch((error) => {
        if (active) setState({ config: null, loading: false, error });
      });

    return () => {
      active = false;
    };
  }, []);

  return <AppConfigContext value={state}>{children}</AppConfigContext>;
}
