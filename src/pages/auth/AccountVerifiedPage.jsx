import { ArrowRight, CircleCheck } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import StatusList from '@/components/auth/StatusList';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button, Card, ProgressBar } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

const SETUP_STEPS = [
  { label: 'Email verified', status: 'done' },
  { label: 'Add your services, business or coverage area', status: 'todo' },
  { label: 'Upload a valid ID', status: 'todo' },
  { label: 'Add payment or payout details', status: 'todo' },
];

export default function AccountVerifiedPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout panel="signup">
      <div className="flex flex-col gap-5.5">
        <AuthHeader icon={<CircleCheck />} iconTone="success" title="You’re verified!">
          Your email is confirmed. Finish your profile to unlock everything AskMico offers for your
          role.
        </AuthHeader>

        <Card tone="surface" className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-4">
            <p className="font-bold text-ink">Profile setup</p>
            <p className="text-sm font-semibold text-primary">20% complete</p>
          </div>
          <ProgressBar value={20} label="Profile setup" />
          <StatusList items={SETUP_STEPS} />
        </Card>

        <Button fullWidth rightIcon={<ArrowRight />} onClick={() => navigate(ROUTES.signupTerms)}>
          Continue
        </Button>
      </div>
    </AuthLayout>
  );
}
