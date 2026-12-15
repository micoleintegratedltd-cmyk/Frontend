import { useContext } from 'react';
import { AppConfigContext } from '@/context/appConfigContext';

/** Returns { config, loading, error }. Must be used inside <AppConfigProvider>. */
export function useAppConfig() {
  const value = useContext(AppConfigContext);
  if (!value) throw new Error('useAppConfig must be used inside <AppConfigProvider>.');
  return value;
}
