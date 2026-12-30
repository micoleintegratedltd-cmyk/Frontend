import { useState } from 'react';
import { useNavigate } from 'react-router';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import SecurityFields from '@/components/onboarding/SecurityFields';
import { useOnboarding } from '@/hooks/useOnboarding';
import { ROUTES } from '@/routes/paths';
import { EMPTY_SECURITY, completeOnboarding } from '@/services/onboardingService';
import { errorMessage } from '@/utils/errors';

/** Step 5 — two-step verification, security question and login alerts. Finishes onboarding. */
export default function OnboardingSafetyPage() {
  const navigate = useNavigate();
  const { answers, options, user, update, clear } = useOnboarding();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [answerError, setAnswerError] = useState('');
  const security = { ...EMPTY_SECURITY, ...answers.security };
  const set = (changes) => {
    update('security', changes);
    if ('answer' in changes) setAnswerError('');
  };

  const finish = async (finalAnswers) => {
    setSaving(true);
    setError('');
    try {
      await completeOnboarding(finalAnswers);
      clear();
      navigate(ROUTES.dashboard);
    } catch (finishError) {
      setError(errorMessage(finishError));
      setSaving(false);
    }
  };

  const handleFinish = () => {
    if (security.question && (security.answer ?? '').trim().length < 2) {
      setAnswerError('Enter an answer you’ll remember');
      return;
    }
    finish({ ...answers, security });
  };

  return (
    <OnboardingStep
      step={5}
      title="Keep your account secure"
      intro="Add extra protection. You can change these anytime in Account settings."
      back={ROUTES.onboardingNotifications}
      onSkip={() => finish({ ...answers, security: null })}
      onContinue={handleFinish}
      continueLabel="Finish and go to dashboard"
      saving={saving}
      error={error}
    >
      <SecurityFields
        security={security}
        options={options}
        phoneMasked={user.phoneMasked}
        errors={{ answer: answerError }}
        onChange={set}
      />
    </OnboardingStep>
  );
}
