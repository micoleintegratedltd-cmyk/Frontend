import { generatePath, useParams } from 'react-router';
import CallCard from '@/components/chat/CallCard';
import PageLoader from '@/components/layout/PageLoader';
import { LoadError, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getQuote } from '@/services/quoteService';

/** In-app call (alternate path). */
export default function QuoteCallPage() {
  const { id } = useParams();
  const { data: quote, error } = useServiceData(getQuote, { id });

  if (error) {
    return (
      <LoadError title="We couldn’t start this call" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!quote) return <PageLoader />;
  return (
    <CallCard
      name={quote.provider.name}
      image={quote.provider.image}
      subtitle={`Negotiating quote #${quote.id}`}
      chatUrl={generatePath(ROUTES.quoteChat, { id: quote.id })}
      note="This call is recorded and saved to your quote history."
    />
  );
}
