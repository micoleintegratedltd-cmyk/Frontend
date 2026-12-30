import { useState } from 'react';
import { Inbox, RotateCw } from 'lucide-react';
import { useLocation } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import TimerNote from '@/components/auth/TimerNote';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Card, TextLink } from '@/components/ui';
import { useCountdown } from '@/hooks/useCountdown';
import { ROUTES } from '@/routes/paths';
import { forgotPassword, MOCK_RESET_TOKEN } from '@/services/authService';
import { formatTimer } from '@/utils/format';
import { errorMessage } from '@/utils/errors';

const RESEND_COOLDOWN = 60;
const STEPS = ['Open the email from AskMico', 'Tap “Reset password”', 'Choose a new password'];

export default function CheckInboxPage() {
  const location = useLocation();
  const email = location.state?.email;
  const [failure, setFailure] = useState('');
  const [resending, setResending] = useState(false);
  const cooldown = useCountdown(0);
  const resent = cooldown.remaining > 0;

  const handleResend = async () => {
    setResending(true);
    setFailure('');
    try {
      await forgotPassword({ email });
      cooldown.start(RESEND_COOLDOWN);
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setResending(false);
    }
  };

  const differentEmail = (
    <p className="text-center">
      Wrong email?{' '}
      <TextLink to={ROUTES.forgotPassword} state={{ email }}>
        Use a different email
      </TextLink>
    </p>
  );

  return (
    <AuthLayout panel="recovery" back={{ to: ROUTES.login, label: 'Back to log in' }}>
      <div className="flex flex-col gap-5.5">
        <AuthHeader icon={<Inbox />} title="Check your inbox">
          If an account exists for {email ?? 'that email'}, a reset link is on its way.
        </AuthHeader>

        {failure && (
          <Alert variant="danger" title="Something went wrong">
            {failure}
          </Alert>
        )}

        {resent ? (
          <>
            <Alert variant="success" title="New reset link sent">
              Older links stop working once a new one is sent. Check your spam folder too.
            </Alert>
            <TimerNote>You can resend again in {formatTimer(cooldown.remaining)}</TimerNote>
            {differentEmail}
          </>
        ) : (
          <>
            <Card tone="surface" className="p-5">
              <ol className="flex flex-col gap-4">
                {STEPS.map((step, index) => (
                  <li key={step} className="flex items-center gap-3 text-ink">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Card>

            <Button
              variant="secondary"
              fullWidth
              leftIcon={<RotateCw />}
              loading={resending}
              onClick={handleResend}
            >
              Resend link
            </Button>

            {differentEmail}

            <p className="text-center">
              Link not working?{' '}
              <TextLink to={ROUTES.resetPasswordExpired} state={{ email }}>
                It may have expired
              </TextLink>
            </p>
          </>
        )}

        {MOCK_RESET_TOKEN && (
          <p className="rounded-md border border-dashed border-border p-3 text-center text-sm text-muted">
            Mock mode: no email is sent.{' '}
            <TextLink to={`${ROUTES.resetPassword}?token=${MOCK_RESET_TOKEN}`}>
              Open the reset link
            </TextLink>
          </p>
        )}
      </div>
    </AuthLayout>
  );
}
