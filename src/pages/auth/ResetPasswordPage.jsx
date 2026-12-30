import { useEffect, useState } from 'react';
import { Circle, CircleCheck, Lock } from 'lucide-react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, PasswordInput } from '@/components/ui';
import { useFormState } from '@/hooks/useFormState';
import { ROUTES } from '@/routes/paths';
import { checkResetToken, resetPassword } from '@/services/authService';
import { cn } from '@/utils/cn';
import { hasErrors, passwordChecks, passwordStrength } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

// Indexed by strength score (0–4): Weak, Fair, Strong, Very strong.
const BAR_COLOURS = ['', 'bg-danger', 'bg-primary', 'bg-success', 'bg-success'];
const LABEL_COLOURS = ['', 'text-danger', 'text-primary', 'text-success', 'text-success'];

function StrengthMeter({ password }) {
  // All 3 rules = "Strong" (3 of 4 bars); a symbol fills the 4th.
  const { score, label } = passwordStrength(password);

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-2" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-1 flex-1 rounded-full',
              index < score ? BAR_COLOURS[score] : 'bg-border',
            )}
          />
        ))}
      </div>
      <span className={cn('min-w-12 text-right text-sm font-semibold', LABEL_COLOURS[score])}>
        {label}
      </span>
    </div>
  );
}

function PasswordRules({ password }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {passwordChecks(password).map(({ label, met }) => (
        <li
          key={label}
          className={cn('flex items-center gap-2 text-sm', met ? 'text-success' : 'text-muted')}
        >
          {met ? (
            <CircleCheck className="size-4" aria-label="Met" />
          ) : (
            <Circle className="size-4" aria-label="Not met" />
          )}
          {label}
        </li>
      ))}
    </ul>
  );
}

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { values, setErrors, field } = useFormState({ password: '', confirm: '' });
  const [failure, setFailure] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // An expired or used link goes straight to the expired-link screen.
  useEffect(() => {
    if (!token) return;
    checkResetToken({ token }).catch((error) => {
      if (error.data?.code === 'TOKEN_EXPIRED')
        navigate(ROUTES.resetPasswordExpired, { replace: true });
    });
  }, [token, navigate]);

  if (!token) return <Navigate to={ROUTES.resetPasswordExpired} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    let confirm = '';
    if (!values.confirm) confirm = 'Confirm your new password.';
    else if (values.confirm !== values.password) confirm = 'Passwords don’t match.';
    const nextErrors = {
      password: passwordChecks(values.password).every((check) => check.met)
        ? ''
        : 'Your password doesn’t meet all the requirements.',
      confirm,
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    setFailure('');
    try {
      await resetPassword({ token, password: values.password });
      navigate(ROUTES.resetPasswordDone, { replace: true });
    } catch (error) {
      if (error.data?.code === 'TOKEN_EXPIRED')
        navigate(ROUTES.resetPasswordExpired, { replace: true });
      else setFailure(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout panel="recovery" back={{ to: ROUTES.login, label: 'Back to log in' }}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
        <AuthHeader icon={<Lock />} title="Create a new password">
          Choose a strong password you haven’t used on AskMico before.
        </AuthHeader>

        {failure && (
          <Alert variant="danger" title="Something went wrong">
            {failure}
          </Alert>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <PasswordInput
              label="New password"
              autoComplete="new-password"
              placeholder="Create a new password"
              {...field('password')}
            />
            <StrengthMeter password={values.password} />
            <PasswordRules password={values.password} />
          </div>
          <PasswordInput
            label="Confirm new password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            {...field('confirm')}
          />
        </div>

        <Button type="submit" fullWidth loading={submitting}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
