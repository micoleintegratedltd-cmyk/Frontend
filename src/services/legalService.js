import { api, isMocked, mockResponse } from './api';
import legalMock from '@/mocks/legal.json';

const USE_MOCKS = isMocked('legal');

// Our document ids → the API's document kinds ("community" has no API document yet).
const KINDS = { terms: 'terms_of_service', privacy: 'privacy_policy', escrow: 'escrow_payments' };

// Always mocked: the API only sends each document's title, summary and URL, not the text.
export async function getLegalDocument(type) {
  return mockResponse({ ...legalMock[type], updated: legalMock.updated }, 200);
}

// The API refuses to accept a document that wasn't opened first.
export async function acceptLegalDocuments({ opened = {}, marketingOptIn = false }) {
  if (USE_MOCKS) return mockResponse({ accepted: true });

  const { data: documents } = await api.get('/legal/documents');
  const openedKinds = Object.keys(opened).map((id) => KINDS[id]);
  await Promise.all(
    documents
      .filter((document) => openedKinds.includes(document.kind))
      .map((document) => api.post(`/legal/documents/${document.id}/open`)),
  );
  const { data } = await api.post('/legal/accept', {
    documentIds: documents.filter((document) => document.required).map((document) => document.id),
    marketingOptIn: Boolean(marketingOptIn),
  });
  return data;
}

export async function getLegalStatus() {
  if (USE_MOCKS) return mockResponse({ accepted: false, marketingOptIn: false });

  const { data } = await api.get('/legal/status');
  const accepted = (kind) => data.documents.some((doc) => doc.kind === kind && doc.accepted);
  return {
    accepted: data.allRequiredAccepted,
    termsPrivacy: accepted('terms_of_service') && accepted('privacy_policy'),
    escrow: accepted('escrow_payments'),
    marketingOptIn: data.marketingOptIn,
  };
}
