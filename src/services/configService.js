import { api, isMocked, mockResponse } from './api';
import appConfigMock from '@/mocks/appConfig.json';

const USE_MOCKS = isMocked('config');

// GET /config has no app name, logo or WhatsApp number yet, so those stay in the mock.
export async function getAppConfig() {
  if (USE_MOCKS) return mockResponse(appConfigMock);

  const { data } = await api.get('/config');
  return {
    appName: appConfigMock.appName,
    logoUrl: appConfigMock.logoUrl,
    whatsappNumber: appConfigMock.whatsappNumber,
    googleClientId: data.google?.clientIds?.[0] ?? null,
  };
}
