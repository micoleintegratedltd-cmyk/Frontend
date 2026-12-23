import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router';
import AuthHeader from '@/components/auth/AuthHeader';
import StatusList from '@/components/auth/StatusList';
import AuthLayout from '@/components/layout/AuthLayout';
import { Button, Card, ProgressBar } from '@/components/ui';
import { roleHome } from '@/constants/roles';
import { ROUTES } from '@/routes/paths';

const STEPS = ['Identity verified', 'Loading your dashboard', 'Syncing messages'];
const STEP_MS = 1200;

export default function SigningInView({ user }) {
  const navigate = useNavigate();
  const [done, setDone] = useState(1);
  const destination =
    user.role === 'client' && user.onboardingComplete === false
      ? ROUTES.onboardingTerms
      : roleHome(user.role);

  useEffect(() => {
    const timer = setTimeout(
      () => (done < STEPS.length ? setDone(done + 1) : navigate(destination)),
      STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [done, navigate, destination]);

  const items = STEPS.map((label, index) => ({
    label,
    status: index < done ? 'done' : 'active',
  }));

  return (
    <AuthLayout panel="login">
      <div className="flex flex-col gap-5.5">
        <AuthHeader
          icon={<ShieldCheck />}
          iconTone="success"
          title={`You’re in, ${user.firstName}`}
        >
          We’re getting your workspace ready. This only takes a moment.
        </AuthHeader>

        <Card tone="surface" className="flex flex-col gap-4 p-5">
          <ProgressBar value={((done + 0.2) / STEPS.length) * 100} label="Signing you in" />
          <StatusList items={items} />
        </Card>

        <Button fullWidth rightIcon={<ArrowRight />} onClick={() => navigate(destination)}>
          Go to dashboard
        </Button>
      </div>
    </AuthLayout>
  );
}
