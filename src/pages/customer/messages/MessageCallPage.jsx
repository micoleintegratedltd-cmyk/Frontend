import { useParams } from 'react-router';
import CallCard from '@/components/chat/CallCard';
import PageLoader from '@/components/layout/PageLoader';
import { LoadError, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getConversation } from '@/services/messageService';
import { messageUrl } from '@/utils/messageLinks';

/** Call from a conversation (the same screen as the quote call). */
export default function MessageCallPage() {
  const { id } = useParams();
  const { data: conversation, error } = useServiceData(getConversation, { id });

  if (error) {
    return (
      <LoadError title="We couldn’t start this call" error={error}>
        <TextLink to={ROUTES.messages}>Back to messages</TextLink>
      </LoadError>
    );
  }
  if (!conversation) return <PageLoader />;
  return (
    <CallCard
      name={conversation.name}
      image={conversation.image}
      initials={conversation.initials}
      subtitle={conversation.about?.label ?? 'In-app call'}
      chatUrl={messageUrl(id)}
      note="This call is recorded and saved to your chat history."
    />
  );
}
