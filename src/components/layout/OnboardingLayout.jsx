import { useState } from 'react';
import { Link, useMatches, useNavigate } from 'react-router';
import HelpLink from '@/components/auth/HelpLink';
import { AskMicoButton, Button, LoadError, Logo, Spinner } from '@/components/ui';
import OnboardingProvider from '@/context/OnboardingProvider';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useOnboarding } from '@/hooks/useOnboarding';
import { ROUTES } from '@/routes/paths';
import { saveOnboardingStep } from '@/services/onboardingService';
import SuspenseOutlet from './SuspenseOutlet';

function OnboardingHeader() {
  const { config } = useAppConfig();
  const { answers } = useOnboarding();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const handleSaveAndExit = async () => {
    setSaving(true);
    try {
      if (answers) await saveOnboardingStep('draft', answers);
    } finally {
      setSaving(false);
      navigate(ROUTES.dashboard);
    }
  };

  return (
    <header className="border-b border-border bg-white">
      <div className="flex h-20 items-center justify-between gap-4 px-5 sm:h-35 sm:px-16">
        <Link to={ROUTES.dashboard} aria-label="AskMico dashboard">
          <Logo src={config?.logoUrl} />
        </Link>
        <div className="flex items-center gap-9">
          <div className="hidden md:block">
            <HelpLink />
          </div>
          <Button variant="outline" loading={saving} onClick={handleSaveAndExit}>
            Save &amp; exit
          </Button>
        </div>
      </div>
    </header>
  );
}

function OnboardingContent() {
  const { loading, error } = useOnboarding();

  if (error) {
    return <LoadError title="We couldn’t load your setup" error={error} />;
  }
  if (loading) {
    return (
      <div className="flex justify-center py-20 text-primary">
        <Spinner size="lg" />
      </div>
    );
  }
  return <SuspenseOutlet />;
}

/** Shares the onboarding answers with every step. */
export default function OnboardingLayout() {
  // Each step ends in its Continue button, where the floating button would sit.
  const formPage = useMatches().some((match) => match.handle?.form);
  return (
    <OnboardingProvider>
      <div className="flex min-h-screen flex-col bg-canvas">
        <OnboardingHeader />
        <main className="w-full flex-1 px-5 pt-8 pb-28 sm:px-10 sm:pt-11">
          <div className="mx-auto w-full max-w-260">
            <OnboardingContent />
          </div>
        </main>
        {!formPage && <AskMicoButton />}
      </div>
    </OnboardingProvider>
  );
}
