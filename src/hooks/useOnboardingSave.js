import { useState } from 'react';
import { useNavigate } from 'react-router';
import { saveOnboardingStep } from '@/services/onboardingService';
import { useOnboarding } from './useOnboarding';
import { errorMessage } from '@/utils/errors';

/** Save one onboarding section, then move on. */
export function useOnboardingSave() {
  const { answers } = useOnboarding();
  const navigate = useNavigate();
  const [state, setState] = useState({ saving: false, error: '' });

  const save = async (section, next) => {
    setState({ saving: true, error: '' });
    try {
      await saveOnboardingStep(section, answers[section]);
      navigate(next);
    } catch (saveError) {
      setState({ saving: false, error: errorMessage(saveError) });
    }
  };

  return { ...state, save };
}
