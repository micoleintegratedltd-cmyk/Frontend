import { Send } from 'lucide-react';
import { generatePath, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Button, LoadError, ResultCard, StatusPill, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getRequest } from '@/services/requestService';
import { formatDayHour, shortId } from '@/utils/format';

/** "Request sent to Chidi". */
export default function RequestSentPage() {
  const { id } = useParams();
  const { data: request, error } = useServiceData(getRequest, { id });

  if (error) {
    return (
      <LoadError title="We couldn’t open this request" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!request) return <PageLoader />;

  return (
    <ResultCard
      icon={<Send />}
      title={`Request sent to ${request.provider.shortName}`}
      items={[
        { label: 'Request', value: `#${shortId(request.id)}` },
        { label: 'Service', value: request.serviceLabel },
        { label: 'Preferred date', value: formatDayHour(request.visitAt) },
        { label: 'Status', value: <StatusPill tone="warning">Requested</StatusPill> },
      ]}
      actions={
        <>
          <Button
            to={`${generatePath(ROUTES.project, { id: request.projectId })}?tab=quotes`}
            fullWidth
          >
            View request
          </Button>
          <Button to={ROUTES.dashboard} variant="secondary" fullWidth>
            Back to home
          </Button>
        </>
      }
    >
      {request.provider.shortName} accepts your request and sends you an initial quote. You book the
      site visit after you accept it.
    </ResultCard>
  );
}
