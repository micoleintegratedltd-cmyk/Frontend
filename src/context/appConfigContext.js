import { createContext } from 'react';

/** Holds { config, loading, error } for app-wide settings (logo URL, app name…). */
export const AppConfigContext = createContext(null);
