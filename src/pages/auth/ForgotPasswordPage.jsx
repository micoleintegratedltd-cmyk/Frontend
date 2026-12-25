import { useState } from 'react';
import { ArrowRight, Key, Mail } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Input, TextLink } from '@/components/ui';
import { useFormState } from '@/hooks/useFormState';
import { ROUTES } from '@/routes/paths';
import { forgotPassword } from '@/services/authService';
import { emailError } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { values, setErrors, field } = useFormState({ email: location.state?.email ?? '' });
  const [failure, setFailure] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const error = emailError(values.email);
    setErrors({ email: error });
    if (error) return;

    setSubmitting(true);
    setFailure('');
    try {
      await forgotPassword({ email: values.email });
      navigate(ROUTES.forgotPasswordSent, { state: { email: values.email } });
    } catch (requestError) {
      setFailure(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout panel="recovery" back={{ to: ROUTES.login, label: 'Back to log in' }}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
        <AuthHeader icon={<Key />} title="Forgot your password?">
          Enter the email linked to your account and we’ll send you a reset link.
        </AuthHeader>

        {failure && (
          <Alert variant="danger" title="Something went wrong">
            {failure}
          </Alert>
        )}

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          leftIcon={<Mail />}
          {...field('email')}
        />

        <Button type="submit" fullWidth rightIcon={<ArrowRight />} loading={submitting}>
          Send reset link
        </Button>

        <p className="text-center">
          Remembered it? <TextLink to={ROUTES.login}>Back to log in</TextLink>
        </p>
      </form>
    </AuthLayout>
  );
}
