import { useState } from 'react';
import { hasRequiredAgreements } from '@/components/auth/agreements';
import TermsAcceptance from '@/components/auth/TermsAcceptance';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useOnboardingSave } from '@/hooks/useOnboardingSave';
import { ROUTES } from '@/routes/paths';

/** Read and accept terms & policies (new customers after their first login). */
export default function OnboardingTermsPage() {
  const { answers, update } = useOnboarding();
  const { saving, error: saveError, save } = useOnboardingSave();
  const [error, setError] = useState('');
  const terms = answers.terms;

  const handleCheck = (name, checked) => {
    update('terms', { [name]: checked });
    setError('');
  };

  const handleAccept = () => {
    if (!hasRequiredAgreements(terms)) {
      setError('Tick both agreements above to continue.');
      return;
    }
    save('terms', ROUTES.onboardingWelcome);
  };

  return (
    <OnboardingStep
      title="Read and accept before you start"
      intro="Your account is ready. Open each document below, then accept to continue. We keep a record of what you opened and accepted."
      back={ROUTES.login}
      onContinue={handleAccept}
      continueLabel="Accept and continue"
      saving={saving}
      error={saveError}
    >
      <TermsAcceptance
        opened={terms.opened}
        onOpen={(id) =>
          update('terms', { opened: { ...terms.opened, [id]: new Date().toISOString() } })
        }
        checks={terms}
        onCheck={handleCheck}
        error={error}
      />
    </OnboardingStep>
  );
}
