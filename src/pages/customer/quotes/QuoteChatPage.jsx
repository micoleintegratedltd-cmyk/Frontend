import { useCallback, useEffect } from 'react';
import { Smartphone } from 'lucide-react';
import { generatePath, useParams } from 'react-router';
import ChatPanel from '@/components/chat/ChatPanel';
import RevisedQuoteCard from '@/components/chat/RevisedQuoteCard';
import PageLoader from '@/components/layout/PageLoader';
import ProviderSummary from '@/components/providers/ProviderSummary';
import {
  Alert,
  Breadcrumbs,
  Button,
  Card,
  DetailList,
  Divider,
  LoadError,
  TextLink,
} from '@/components/ui';
import { useCustomer } from '@/hooks/useCustomer';
import { useChatUpdates, useTyping } from '@/hooks/useLive';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import {
  getQuoteMessages,
  markConversationRead,
  sendQuoteMessage,
} from '@/services/messageService';
import { getQuote } from '@/services/quoteService';
import { sendTyping } from '@/services/live';
import { formatCurrency, formatExpiry, shortId } from '@/utils/format';
import { quotesUrl, quoteUrl } from '@/utils/quoteLinks';

function OriginalQuote({ quote }) {
  return (
    <aside className="flex flex-col gap-4 border-t border-border p-5 lg:w-85 lg:border-t-0 lg:border-l">
      <h2 className="font-bold text-ink">Original quote</h2>
      <DetailList
        items={[
          { label: 'Amount', value: formatCurrency(quote.originalTotal) },
          { label: 'Duration', value: quote.duration },
          { label: 'Expires', value: formatExpiry(quote.expiresAt) },
        ]}
      />
      <Divider />
      <Alert variant="info" title="Calls can be recorded">
        In-app calls are recorded for your protection if there’s a dispute later.
      </Alert>
      <Button to={quoteUrl(quote)} variant="secondary" fullWidth>
        Back to quote
      </Button>
    </aside>
  );
}

export default function QuoteChatPage() {
  const { id } = useParams();
  const { data: quote, error: quoteError, reload: reloadQuote } = useServiceData(getQuote, { id });
  const {
    data: chat,
    error: messagesError,
    reload: reloadMessages,
  } = useServiceData(getQuoteMessages, { quoteId: id });
  const { refreshCounts } = useCustomer();
  const messages = chat?.messages;
  const liveIds = chat?.liveIds ?? [];
  const providerId = quote?.provider.id;
  const lastId = messages?.at(-1)?.id;
  const typing = useTyping(liveIds);
  const reload = useCallback(() => {
    reloadMessages();
    reloadQuote();
  }, [reloadMessages, reloadQuote]);
  useChatUpdates(reload, liveIds);

  // The customer has seen the provider's answers here, so they aren't unread in Messages.
  useEffect(() => {
    if (!providerId || !lastId) return;
    markConversationRead({ id: providerId }).then(refreshCounts);
  }, [providerId, lastId, refreshCounts]);

  const error = (!quote && quoteError) || (!messages && messagesError);
  if (error) {
    return (
      <LoadError title="We couldn’t open this chat" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!quote || !messages || quote.id !== id) return <PageLoader />;

  const handleSend = async (message) => {
    await sendQuoteMessage({ quoteId: id, ...message });
    reloadMessages();
  };

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[
          { label: 'Quotes', to: quotesUrl(quote) },
          { label: `Quote #${shortId(id)}`, to: quoteUrl(quote) },
          { label: 'Negotiation' },
        ]}
      />
      <h1 className="sr-only">Chat with {quote.provider.name}</h1>
      <Card rounded="xl" className="flex flex-col overflow-hidden lg:h-180 lg:flex-row">
        <ChatPanel
          className="flex h-150 flex-none lg:h-auto lg:flex-1"
          header={
            <>
              <ProviderSummary provider={quote.provider} />
              <Button
                to={generatePath(ROUTES.quoteCall, { id })}
                variant="secondary"
                size="sm"
                leftIcon={<Smartphone />}
                className="shrink-0"
              >
                Call
              </Button>
            </>
          }
          messages={messages}
          emptyText={`Ask ${quote.provider.shortName} about this quote.`}
          renderSpecial={(message) =>
            message.quote && (
              <RevisedQuoteCard key={message.id} offer={message.quote} quote={quote} />
            )
          }
          typing={typing && `${quote.provider.shortName} is typing…`}
          onSend={handleSend}
          onTyping={() => sendTyping(liveIds[0])}
        />
        <OriginalQuote quote={quote} />
      </Card>
    </div>
  );
}
