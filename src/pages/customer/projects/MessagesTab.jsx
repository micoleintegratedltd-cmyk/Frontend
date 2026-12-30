import ConversationList from '@/components/chat/ConversationList';
import { Button, Card, LoadError, Spinner } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { getProjectConversations } from '@/services/messageService';

/** Messages tab: chats with this project's providers; each opens in Messages. */
export default function MessagesTab({ projectId, onSeeProviders }) {
  const { data: conversations, error } = useServiceData(getProjectConversations, { projectId });

  if (error && !conversations) {
    return <LoadError title="We couldn’t load the messages" error={error} />;
  }
  if (!conversations) {
    return (
      <div className="flex justify-center py-10 text-primary">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <Card rounded="xl" className="flex flex-col gap-2 p-3 sm:p-4">
      <h2 className="px-3 pt-2 text-lead font-bold text-ink">Messages</h2>
      <ConversationList
        conversations={conversations}
        emptyText="No messages yet. Book a visit or request a quote to start a chat."
        className="flex"
      />
      {conversations.length === 0 && (
        <Button variant="secondary" onClick={onSeeProviders} className="mx-3 mb-2 self-start">
          See providers
        </Button>
      )}
    </Card>
  );
}
