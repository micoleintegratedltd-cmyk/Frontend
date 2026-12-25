import { generatePath } from 'react-router';
import { ROUTES } from '@/routes/paths';
import { messageCallUrl, messageUrl } from './messageLinks';

/** Job pages: jobUrl(id); jobUrl(id, ROUTES.jobComplete) etc. for the others. */
export const jobUrl = (id, path = ROUTES.job) => generatePath(path, { id });

/** Chat and call with the job's provider: their conversation in Messages. */
export const jobChatUrl = (job) => messageUrl(job.provider.id);

export const jobCallUrl = (job) => messageCallUrl(job.provider.id);
