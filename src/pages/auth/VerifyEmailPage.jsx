import { useState } from 'react';
import { Mail, Pencil } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import TimerNote from '@/components/auth/TimerNote';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, OtpInput, TextLink } from '@/components/ui';
import { useCountdown } from '@/hooks/useCountdown';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { ROUTES } from '@/routes/paths';
import { resendOtp, verifyOtp } from '@/services/authService';
import { formatTimer, maskEmail } from '@/utils/format';
import { errorMessage } from '@/utils/errors';

const CODE_LIFETIME = 10 * 60;
const RESEND_COOLDOWN = 60;

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const { draft, clear } = useSignupDraft();
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | resent
  const [formError, setFormError] = useState('');
  const [otpKey, setOtpKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const expiry = useCountdown(CODE_LIFETIME);
  const cooldown = useCountdown(0);

  const email = draft.email ? maskEmail(draft.email) : 'your email';

  const handleChange = (value) => {
    setCode(value);
    setFormError('');
    if (status === 'error') setStatus('idle');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (code.length < 6) {
      setFormError('Enter the 6-digit code.');
      return;
    }
    setSubmitting(true);
    try {
      await verifyOtp({ email: draft.email, code, role: draft.role });
      navigate(ROUTES.signupVerified);
    } catch (error) {
      if (error.data?.code === 'INVALID_CODE') setStatus('error');
      else if (error.data?.code === 'CODE_EXPIRED')
        setFormError(`${errorMessage(error)} Use “Resend code” below.`);
      else setFormError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendOtp({ email: draft.email });
      setStatus('resent');
      setCode('');
      setFormError('');
      setOtpKey((key) => key + 1); // remount so the first box gets focus
      cooldown.start(RESEND_COOLDOWN);
      expiry.start(CODE_LIFETIME);
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setResending(false);
    }
  };

  const resendButton = (
    <Button variant="link" onClick={handleResend} disabled={resending}>
      Resend code
    </Button>
  );
  const startOver = { to: ROUTES.signup, onClick: clear };

  return (
    <AuthLayout panel="signup" back={{ to: ROUTES.signupDetails }}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
        <AuthHeader
          step={{ current: 3, label: 'Verify email' }}
          icon={<Mail />}
          title="Check your email"
        >
          We sent a 6-digit code to {email}.
        </AuthHeader>

        {status === 'idle' && (
          <TextLink {...startOver} leftIcon={<Pencil />} className="self-start">
            Wrong email? Start over
          </TextLink>
        )}

        {status === 'resent' && (
          <Alert variant="success" title="New code sent">
            It can take up to a minute to arrive. Check your spam folder too.
          </Alert>
        )}

        <OtpInput
          key={otpKey}
          value={code}
          onChange={handleChange}
          error={formError || status === 'error'}
          autoFocus={status === 'resent'}
        />

        {status === 'error' && (
          <Alert variant="danger" title="That code didn’t work">
            It may be wrong or expired. Use the newest email, or request a new code.
          </Alert>
        )}

        {status === 'idle' && (
          <TimerNote>
            {expiry.remaining > 0
              ? `Code expires in ${formatTimer(expiry.remaining, { padMinutes: true })}`
              : 'This code has expired. Request a new one.'}
          </TimerNote>
        )}
        {status === 'resent' && cooldown.remaining > 0 && (
          <TimerNote>You can resend again in {formatTimer(cooldown.remaining)}</TimerNote>
        )}

        <Button type="submit" fullWidth loading={submitting}>
          {status === 'error' ? 'Try again' : 'Verify email'}
        </Button>

        {status === 'error' && <p className="text-center">Still not working? {resendButton}</p>}
        {(status === 'idle' || (status === 'resent' && cooldown.remaining === 0)) && (
          <p className="text-center">Didn’t get a code? {resendButton}</p>
        )}

        {status !== 'idle' && (
          <TextLink {...startOver} className="self-center">
            Wrong email? Start over
          </TextLink>
        )}
      </form>
    </AuthLayout>
  );
}
