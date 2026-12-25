import { useContext } from 'react';
import { OnboardingContext } from '@/context/onboardingContext';

/** Inside <OnboardingProvider>. `update(section, changes)` merges into one section. */
export function useOnboarding() {
  const value = useContext(OnboardingContext);
  if (!value) throw new Error('useOnboarding must be used inside <OnboardingProvider>.');
  return value;
}
