import { useState } from 'react';
import { CircleAlert, Mail, RotateCw } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button, Input, TextLink } from '@/components/ui';
import { useFormState } from '@/hooks/useFormState';
import { ROUTES } from '@/routes/paths';
import { forgotPassword } from '@/services/authService';
import { emailError } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

export default function ResetLinkExpiredPage() {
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
        <AuthHeader icon={<CircleAlert />} iconTone="danger" title="This link has expired">
          Reset links work once and only for 30 minutes. Request a new one to continue.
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

        <div className="flex flex-col gap-3">
          <Button type="submit" fullWidth leftIcon={<RotateCw />} loading={submitting}>
            Send a new link
          </Button>
          <Button variant="secondary" fullWidth onClick={() => navigate(ROUTES.login)}>
            Back to log in
          </Button>
        </div>

        <p className="text-center">
          Wrong email? <TextLink to={ROUTES.forgotPassword}>Use a different email</TextLink>
        </p>
      </form>
    </AuthLayout>
  );
}
