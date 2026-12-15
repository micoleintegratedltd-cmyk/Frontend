import { api, USE_MOCKS, mockResponse } from './api';
import appConfigMock from '@/mocks/appConfig.json';

/** App-wide settings from the backend: { appName, logoUrl, whatsappNumber }. */
export async function getAppConfig() {
  if (USE_MOCKS) return mockResponse(appConfigMock);

  const { data } = await api.get('/config');
  return data;
}
