import { useState } from 'react';
import { CircleHelp, Mail, Send } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Card, Field, Input } from '@/components/ui';
import { useFormState } from '@/hooks/useFormState';
import { ROUTES } from '@/routes/paths';
import { sendMessage } from '@/services/supportService';
import { cn } from '@/utils/cn';
import { emailError, hasErrors } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

const TOPICS = ['I can’t log in', 'No verification code', 'Account locked', 'Something else'];

function TopicChips({ value, onChange, error }) {
  return (
    <Field label="What’s the issue?" error={error} messageId="topic-message">
      <div role="radiogroup" aria-label="What’s the issue?" className="flex flex-wrap gap-2">
        {TOPICS.map((topic) => {
          const selected = value === topic;
          return (
            <label
              key={topic}
              className={cn(
                'cursor-pointer rounded-full border px-3.5 py-2 text-sm font-medium transition-colors',
                'has-focus-visible:ring-4 has-focus-visible:ring-primary/10',
                selected
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-border bg-white text-body hover:border-primary/40',
              )}
            >
              <input
                type="radio"
                name="topic"
                value={topic}
                checked={selected}
                onChange={() => onChange(topic)}
                className="sr-only"
              />
              {topic}
            </label>
          );
        })}
      </div>
    </Field>
  );
}

function MessageSent({ email, ticket }) {
  const navigate = useNavigate();

  return (
    <AuthLayout panel="help" showHelp={false}>
      <div className="flex flex-col gap-5.5">
        <AuthHeader icon={<Send />} iconTone="success" title="Message sent">
          We’ll reply to {email} within 2 hours.
        </AuthHeader>

        <Card tone="surface" className="p-5">
          <dl className="flex flex-col gap-3">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Ticket number</dt>
              <dd className="font-bold text-ink">{ticket.ticketNumber}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Topic</dt>
              <dd className="font-semibold text-ink">{ticket.topic}</dd>
            </div>
          </dl>
        </Card>

        <div className="flex flex-col gap-3">
          <Button fullWidth onClick={() => navigate(ROUTES.login)}>
            Back to log in
          </Button>
          <Button variant="secondary" fullWidth onClick={() => navigate(ROUTES.home)}>
            Go to home
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}

export default function SupportPage() {
  const { values, errors, setErrors, setField, field } = useFormState({
    topic: '',
    email: '',
    message: '',
  });
  const [ticket, setTicket] = useState(null);
  const [failure, setFailure] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (ticket) return <MessageSent email={values.email} ticket={ticket} />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      topic: values.topic ? '' : 'Choose what the issue is about.',
      email: emailError(values.email),
      message: values.message.trim() ? '' : 'Tell us what’s going on.',
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    setFailure('');
    try {
      setTicket(await sendMessage(values));
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout panel="help" back={{ to: ROUTES.login, label: 'Back to log in' }} showHelp={false}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
        <AuthHeader icon={<CircleHelp />} title="How can we help?">
          Send us a message and we’ll reply by email within 2 hours.
        </AuthHeader>

        {failure && (
          <Alert variant="danger" title="We couldn’t send your message">
            {failure}
          </Alert>
        )}

        <div className="flex flex-col gap-4">
          <TopicChips
            value={values.topic}
            onChange={(topic) => setField('topic', topic)}
            error={errors.topic}
          />
          <Input
            label="Your email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            leftIcon={<Mail />}
            {...field('email')}
          />
          <Input label="Message" placeholder="Describe the issue" {...field('message')} />
        </div>

        <Button type="submit" fullWidth leftIcon={<Send />} loading={submitting}>
          Send message
        </Button>
      </form>
    </AuthLayout>
  );
}
