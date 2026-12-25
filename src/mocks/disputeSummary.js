import { isOpenDispute } from '@/constants/disputeReasons';
import { mockDisputes } from './disputeStore';
import { findMockJob } from './jobStore';
import { findMockProvider } from './providerCatalog';

const HOUR = 60 * 60 * 1000;

/** Open disputes for the dashboard card: { id, title, provider, summary }. */
export function openMockDisputes() {
  return mockDisputes()
    .filter(isOpenDispute)
    .map((dispute) => {
      const job = findMockJob(dispute.jobId);
      const respondBy = new Date(dispute.openedAt).getTime() + 24 * HOUR;
      const hoursLeft = Math.max(0, Math.ceil((respondBy - Date.now()) / HOUR));
      return {
        id: dispute.id,
        title: job.service,
        provider: findMockProvider(job.providerId).name,
        summary:
          dispute.status === 'reviewing'
            ? 'AskMico reviewing'
            : `open, ${hoursLeft} h left to respond`,
      };
    });
}
