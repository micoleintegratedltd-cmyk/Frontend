import { useState } from 'react';
import { Lock, Mail, User } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthLayout from '@/components/layout/AuthLayout';
import {
  Alert,
  Button,
  Divider,
  Input,
  MenuSelect,
  PasswordInput,
  TextLink,
} from '@/components/ui';
import { LOGIN_TYPES } from '@/constants/roles';
import { useFormState } from '@/hooks/useFormState';
import { useSignupDraft } from '@/hooks/useSignupDraft';
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn';
import { ROUTES } from '@/routes/paths';
import { login, resendOtp } from '@/services/authService';
import { emailError, hasErrors } from '@/utils/validation';
import SigningInView from './SigningInView';
import { errorMessage } from '@/utils/errors';

function loginErrorMessage(attemptsLeft) {
  if (attemptsLeft == null) return 'Check your details and try again.';
  if (attemptsLeft === 0)
    return 'Check your details and try again. Your account is locked for 15 minutes.';
  const attempts = attemptsLeft === 1 ? '1 attempt' : `${attemptsLeft} attempts`;
  return `Check your details and try again. ${attempts} left before a 15-minute lock.`;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const google = useGoogleSignIn();
  const { update: updateDraft } = useSignupDraft();
  const { values, errors, setErrors, setField, field } = useFormState({
    accountType: '',
    email: '',
    password: '',
  });
  const [failure, setFailure] = useState(null); // { title, message }
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState(null);

  if (user) return <SigningInView user={user} />;

  // "Verify your email first": send a new code and continue on the verify screen.
  const sendNewCode = async () => {
    try {
      await resendOtp({ email: values.email });
      updateDraft({ email: values.email.trim(), role: values.accountType });
      navigate(ROUTES.signupVerify);
    } catch (error) {
      setFailure({ title: 'We couldn’t send a code', message: errorMessage(error) });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      accountType: values.accountType ? '' : 'Select your account type.',
      email: emailError(values.email),
      password: values.password ? '' : 'Enter your password.',
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const result = await login(values);
      // Accounts with two-step sign-in need a code first.
      if (result.twoStep) {
        navigate(ROUTES.loginTwoStep, {
          state: { ...result.twoStep, accountType: values.accountType },
        });
        return;
      }
      setUser(result.user);
    } catch (error) {
      if (error.data?.code === 'INVALID_CREDENTIALS') {
        setFailure({
          title: 'Incorrect email or password',
          message: loginErrorMessage(error.data.attemptsLeft),
        });
        setErrors({ password: 'That password doesn’t match this account.' });
      } else if (error.data?.code === 'ACCOUNT_LOCKED') {
        setFailure({ title: 'Your account is locked for now', message: errorMessage(error) });
      } else if (error.data?.code === 'ACCOUNT_SUSPENDED') {
        setFailure({ title: 'Your account is suspended', message: errorMessage(error) });
      } else if (error.data?.code === 'EMAIL_NOT_VERIFIED') {
        setFailure({
          title: 'Verify your email first',
          message: errorMessage(error),
          verify: true,
        });
      } else {
        setFailure({ title: 'Something went wrong', message: errorMessage(error) });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout panel="login" back={{ to: ROUTES.welcome }}>
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5.5">
        <AuthHeader icon={<Lock />} title="Welcome back">
          Log in to manage your jobs, orders and payments.
        </AuthHeader>

        {failure && (
          <Alert variant="danger" title={failure.title}>
            {failure.message}
            {failure.verify && (
              <>
                {' '}
                <Button variant="link" onClick={sendNewCode}>
                  Send a new code
                </Button>
              </>
            )}
          </Alert>
        )}

        <div className="flex flex-col gap-4">
          <MenuSelect
            label="Account type"
            placeholder="Select account type"
            leftIcon={<User />}
            options={LOGIN_TYPES}
            value={values.accountType}
            onChange={(value) => setField('accountType', value)}
            error={errors.accountType}
          />
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            leftIcon={<Mail />}
            {...field('email')}
          />
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            {...field('password')}
          />
          <TextLink to={ROUTES.forgotPassword} className="mt-1 self-end">
            Forgot password?
          </TextLink>
        </div>

        <Button type="submit" fullWidth loading={submitting}>
          {failure ? 'Try again' : 'Log in'}
        </Button>

        {!failure && (
          <>
            <Divider>or</Divider>
            <GoogleButton
              loading={google.busy}
              onClick={() => google.start(values.accountType || undefined)}
            />
            {google.error && (
              <p role="alert" className="text-center text-sm text-danger">
                {google.error}
              </p>
            )}
          </>
        )}

        <p className="text-center">
          New to AskMico? <TextLink to={ROUTES.signup}>Create an account</TextLink>
        </p>
      </form>
    </AuthLayout>
  );
}
