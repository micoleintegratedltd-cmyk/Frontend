import { useEffect } from 'react';
import { ArrowLeft, Smartphone } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import ChatAvatar from '@/components/chat/ChatAvatar';
import ChatPanel from '@/components/chat/ChatPanel';
import RevisedQuoteCard from '@/components/chat/RevisedQuoteCard';
import PageLoader from '@/components/layout/PageLoader';
import { Button, Card, LoadError, Spinner, TextLink } from '@/components/ui';
import { useCustomer } from '@/hooks/useCustomer';
import { useChatUpdates, useTyping } from '@/hooks/useLive';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import {
  getConversation,
  getConversations,
  markConversationRead,
  sendMessage,
} from '@/services/messageService';
import { sendTyping } from '@/services/live';
import { cn } from '@/utils/cn';
import { messageCallUrl } from '@/utils/messageLinks';
import ConversationList from '@/components/chat/ConversationList';

const isDesktop = () => window.matchMedia('(min-width: 64rem)').matches;

function ChatHeader({ conversation }) {
  const { id, support, name, image, initials, about } = conversation;
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to={ROUTES.messages}
          aria-label="All conversations"
          className="flex size-9 shrink-0 items-center justify-center rounded-md text-ink hover:bg-surface lg:hidden"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <ChatAvatar image={image} initials={initials} className="size-10 text-sm" />
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-control font-bold text-ink">{name}</h2>
          {about && <p className="truncate text-sm text-muted">{about.label}</p>}
        </div>
      </div>
      {!support && (
        <div className="flex gap-2.5">
          <Button to={messageCallUrl(id)} variant="secondary" size="sm" leftIcon={<Smartphone />}>
            Call
          </Button>
          {about?.to && (
            <Button to={about.to} variant="secondary" size="sm">
              View project
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/** The open conversation. Marks it read while it's on screen. */
function OpenConversation({ id, onScreen, onChange, className }) {
  const { data, error, reload } = useServiceData(getConversation, { id });
  const { refreshCounts } = useCustomer();
  const conversation = data?.id === id ? data : null;
  const liveIds = conversation?.liveIds ?? [];
  const typing = useTyping(liveIds);
  useChatUpdates(reload, liveIds);
  const unread = conversation?.unread ?? 0;

  useEffect(() => {
    if (!unread || !onScreen) return;
    markConversationRead({ id }).then(() => {
      refreshCounts();
      onChange();
    });
  }, [id, unread, onScreen, refreshCounts, onChange]);

  if (error && !conversation) {
    return (
      <div className={cn('flex-1 flex-col p-5', className)}>
        <LoadError title="We couldn’t open this conversation" error={error}>
          <TextLink to={ROUTES.messages}>See all conversations</TextLink>
        </LoadError>
      </div>
    );
  }
  if (!conversation) {
    return (
      <div className={cn('flex-1 items-center justify-center text-primary', className)}>
        <Spinner size="lg" />
      </div>
    );
  }

  const handleSend = async (message) => {
    await sendMessage({ conversationId: id, ...message });
    reload();
    onChange();
  };

  return (
    <ChatPanel
      className={cn('flex-1', className)}
      header={<ChatHeader conversation={conversation} />}
      messages={conversation.messages}
      emptyText={`Say hello to ${conversation.name}.`}
      renderSpecial={(message) =>
        message.quote && (
          <RevisedQuoteCard
            key={message.id}
            offer={message.quote}
            quote={conversation.quotes[message.quoteId]}
          />
        )
      }
      typing={typing && `${conversation.name} is typing…`}
      onSend={handleSend}
      onTyping={() => sendTyping(liveIds[0])}
    />
  );
}

/** Below lg the list and the open chat take turns. */
export default function MessagesPage() {
  const [params] = useSearchParams();
  const requested = params.get('c');
  const { data: conversations, error, reload } = useServiceData(getConversations);
  useChatUpdates(reload);

  if (error && !conversations) {
    return (
      <LoadError title="We couldn’t load your messages" error={error}>
        <TextLink to={ROUTES.dashboard}>Back to home</TextLink>
      </LoadError>
    );
  }
  if (!conversations) return <PageLoader />;

  // On a large screen the newest conversation opens when none is chosen.
  const openId = requested ?? conversations[0]?.id ?? null;

  return (
    <div className="flex flex-col gap-6 lg:mt-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-h1">Messages</h1>
        <p>Chat with providers and AskMico support.</p>
      </div>
      <Card rounded="xl" className={cn('flex overflow-hidden lg:h-190', requested && 'h-150')}>
        <ConversationList
          conversations={conversations}
          openId={openId}
          openOnDesktopOnly={!requested}
          className={cn(
            'w-full border-border lg:w-85 lg:shrink-0 lg:border-r',
            requested ? 'hidden lg:flex' : 'flex',
          )}
        />
        {openId && (
          <OpenConversation
            key={openId}
            id={openId}
            onScreen={Boolean(requested) || isDesktop()}
            onChange={reload}
            className={requested ? 'flex' : 'hidden lg:flex'}
          />
        )}
      </Card>
    </div>
  );
}
