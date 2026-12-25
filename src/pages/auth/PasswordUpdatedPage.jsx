import { ArrowRight, CircleCheck } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthLayout from '@/components/layout/AuthLayout';
import { Alert, Button } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

export default function PasswordUpdatedPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout panel="recovery">
      <div className="flex flex-col gap-5.5">
        <AuthHeader icon={<CircleCheck />} iconTone="success" title="Password updated">
          Your password has been changed. For your security, we’ve signed you out on other devices.
        </AuthHeader>

        <Alert variant="info" title="Keep your account safe">
          Never share your password or one-time codes, not even with AskMico staff.
        </Alert>

        <Button fullWidth rightIcon={<ArrowRight />} onClick={() => navigate(ROUTES.login)}>
          Back to log in
        </Button>
      </div>
    </AuthLayout>
  );
}
