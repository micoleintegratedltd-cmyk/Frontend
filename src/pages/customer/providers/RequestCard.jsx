import RequestServiceButton from '@/components/providers/RequestServiceButton';
import { Button, Card } from '@/components/ui';
import { lastResultsUrl } from '@/utils/searchParams';

/** Side card: request a service, or go back to the last search results. */
export default function RequestCard({ provider, title, action }) {
  return (
    <Card as="section" rounded="xl" className="flex flex-col gap-2.5 p-5 sm:p-6">
      <h2 className="text-lead font-bold text-ink">{title}</h2>
      <RequestServiceButton provider={provider} fullWidth>
        {action}
      </RequestServiceButton>
      <Button to={lastResultsUrl()} variant="secondary" fullWidth>
        Back to results
      </Button>
    </Card>
  );
}
