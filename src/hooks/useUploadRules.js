import appConfigMock from '@/mocks/appConfig.json';
import { useAppConfig } from './useAppConfig';

/** Upload limits for one kind from GET /config: { maxBytes, contentTypes }. */
export function useUploadRules(kind) {
  const { config } = useAppConfig();
  return config?.uploads?.[kind] ?? appConfigMock.uploads[kind];
}
