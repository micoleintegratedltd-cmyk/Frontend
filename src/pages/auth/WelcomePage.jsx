import { ArrowRight, Loader } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button, Divider, TextLink } from '@/components/ui';
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn';
import { ROUTES } from '@/routes/paths';

export default function WelcomePage() {
  const navigate = useNavigate();
  const google = useGoogleSignIn();

  return (
    <AuthLayout panel="login">
      <div className="flex flex-col gap-5.5">
        <AuthHeader icon={<Loader />} title="Welcome to AskMico">
          Hire artisans, find paid work, sell materials or verify jobs. One marketplace for clients,
          SMEs, agencies, vendors and field verifiers.
        </AuthHeader>

        <div className="flex flex-col gap-3">
          <Button fullWidth rightIcon={<ArrowRight />} onClick={() => navigate(ROUTES.signup)}>
            Create an account
          </Button>
          <Button variant="secondary" fullWidth onClick={() => navigate(ROUTES.login)}>
            Log in
          </Button>
        </div>

        <Divider>or</Divider>

        <GoogleButton loading={google.busy} onClick={() => google.start(undefined)} />
        {google.error && (
          <p role="alert" className="text-center text-sm text-danger">
            {google.error}
          </p>
        )}

        <p className="text-center">
          By continuing you agree to our{' '}
          <TextLink to={ROUTES.terms}>Terms &amp; Privacy Policy</TextLink>
        </p>
      </div>
    </AuthLayout>
  );
}
