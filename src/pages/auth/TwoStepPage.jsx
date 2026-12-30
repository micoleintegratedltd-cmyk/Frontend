import { useEffect, useRef, useState } from 'react';
import { KeyRound, MessageCircleQuestion, ShieldCheck, Smartphone } from 'lucide-react';
import { Navigate, useLocation } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Checkbox, Input, OtpInput, TextLink } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import { sendTwoStepCode, verifyTwoStep } from '@/services/authService';
import SigningInView from './SigningInView';
import { errorMessage } from '@/utils/errors';

const METHODS = {
  sms: {
    icon: <Smartphone />,
    title: 'Enter your sign-in code',
    text: (hint) => `We sent a 6-digit code to ${hint}. It keeps your account safe on new devices.`,
    switchLabel: 'Text me a code instead',
  },
  totp: {
    icon: <KeyRound />,
    title: 'Enter the code from your app',
    text: () =>
      'Open Google Authenticator (or the app you use) and enter the 6-digit code for AskMico.',
    switchLabel: 'Use my authenticator app instead',
  },
  security_question: {
    icon: <MessageCircleQuestion />,
    title: 'Answer your security question',
    text: () => 'Type the answer you chose when you set up two-step sign-in.',
    switchLabel: 'Answer my security question instead',
  },
};

/** The login challenge comes in the navigation state. */
export default function TwoStepPage() {
  const { state: challenge } = useLocation();
  const methods = (challenge?.methods ?? []).filter((method) => METHODS[method]);
  const [method, setMethod] = useState(methods.includes('sms') ? 'sms' : methods[0]);
  const [code, setCode] = useState('');
  const [trustDevice, setTrustDevice] = useState(false);
  const [sentTo, setSentTo] = useState(challenge?.phoneHint ?? 'your phone');
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState(null);
  const sent = useRef(false);

  const sendCode = async () => {
    setError('');
    try {
      const result = await sendTwoStepCode({ challengeToken: challenge.challengeToken });
      if (result.sentTo) setSentTo(result.sentTo);
    } catch (sendError) {
      setError(errorMessage(sendError));
    }
  };

  useEffect(() => {
    if (method === 'sms' && challenge && !sent.current) {
      sent.current = true;
      sendCode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method]);

  if (!challenge?.challengeToken || !method) return <Navigate to={ROUTES.login} replace />;
  if (user) return <SigningInView user={user} />;

  const look = METHODS[method];
  const isCode = method !== 'security_question';

  const submit = async (event) => {
    event.preventDefault();
    if (isCode ? code.length < 6 : !code.trim()) {
      setError(isCode ? 'Enter the 6-digit code.' : 'Type your answer.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const result = await verifyTwoStep({
        challengeToken: challenge.challengeToken,
        method,
        code: code.trim(),
        trustDevice,
      });
      setUser(result.user);
    } catch (verifyError) {
      if (verifyError.data?.code === 'CHALLENGE_EXPIRED') setExpired(true);
      setError(errorMessage(verifyError));
      setSubmitting(false);
    }
  };

  const switchTo = (next) => {
    setMethod(next);
    setCode('');
    setError('');
  };

  return (
    <AuthLayout panel="login" back={{ to: ROUTES.login, label: 'Back to log in' }}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-5.5">
        <AuthHeader icon={look.icon} title={look.title}>
          {look.text(sentTo)}
        </AuthHeader>

        {expired ? (
          <Alert variant="danger" title="This sign-in has expired">
            {error} <TextLink to={ROUTES.login}>Log in again</TextLink>
          </Alert>
        ) : (
          <>
            {isCode ? (
              <OtpInput value={code} onChange={setCode} error={error} />
            ) : (
              <Input
                label="Your answer"
                autoComplete="off"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                error={error}
              />
            )}
            <Checkbox
              checked={trustDevice}
              onChange={(event) => setTrustDevice(event.target.checked)}
            >
              Trust this device, so it doesn’t ask for a code next time
            </Checkbox>
            <Button type="submit" fullWidth leftIcon={<ShieldCheck />} loading={submitting}>
              Verify and log in
            </Button>
          </>
        )}

        <div className="flex flex-col items-center gap-2">
          {method === 'sms' && (
            <Button variant="link" onClick={sendCode}>
              Send a new code
            </Button>
          )}
          {methods
            .filter((other) => other !== method)
            .map((other) => (
              <Button key={other} variant="link" onClick={() => switchTo(other)}>
                {METHODS[other].switchLabel}
              </Button>
            ))}
        </div>
      </form>
    </AuthLayout>
  );
}
