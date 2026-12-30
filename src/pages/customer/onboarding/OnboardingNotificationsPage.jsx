import NotificationFields from '@/components/onboarding/NotificationFields';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useOnboardingSave } from '@/hooks/useOnboardingSave';
import { ROUTES } from '@/routes/paths';

/** Step 4 — notification channels and quiet hours. */
export default function OnboardingNotificationsPage() {
  const { answers, update } = useOnboarding();
  const { saving, error, save } = useOnboardingSave();

  return (
    <OnboardingStep
      step={4}
      title="How should we keep you updated?"
      intro="Choose where you get quotes, booking updates and messages."
      back={ROUTES.onboardingPreferences}
      onSkip={() => save('notifications', ROUTES.onboardingSafety)}
      onContinue={() => save('notifications', ROUTES.onboardingSafety)}
      saving={saving}
      error={error}
    >
      <NotificationFields
        notifications={answers.notifications}
        onChange={(changes) => update('notifications', changes)}
      />
    </OnboardingStep>
  );
}
