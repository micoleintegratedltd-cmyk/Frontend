import accountMock from './account.json';
import { getMockState } from './mockState';

export const mockAddresses = () => getMockState().account?.addresses ?? accountMock.addresses;
