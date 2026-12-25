import { useCallback, useEffect, useMemo, useState } from 'react';
import { getOnboarding } from '@/services/onboardingService';
import { OnboardingContext } from './onboardingContext';

const STORAGE_KEY = 'askmico_onboarding';

function readStored() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Never keep the security answer in browser storage. */
function storable(answers) {
  return { ...answers, security: { ...answers.security, answer: '' } };
}

/** Answers are mirrored to sessionStorage so a refresh keeps them. */
export default function OnboardingProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, user: null, options: null });
  const [answers, setAnswers] = useState(readStored);

  useEffect(() => {
    let active = true;

    getOnboarding()
      .then(({ user, options, draft }) => {
        if (!active) return;
        setState({ loading: false, error: null, user, options });
        setAnswers((current) => current ?? draft);
      })
      .catch((error) => {
        if (active) setState({ loading: false, error, user: null, options: null });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (answers) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(storable(answers)));
  }, [answers]);

  const update = useCallback(
    (section, changes) =>
      setAnswers((current) => ({ ...current, [section]: { ...current[section], ...changes } })),
    [],
  );

  const clear = useCallback(() => sessionStorage.removeItem(STORAGE_KEY), []);

  const value = useMemo(
    () => ({ ...state, loading: state.loading || !answers, answers, update, clear }),
    [state, answers, update, clear],
  );

  return <OnboardingContext value={value}>{children}</OnboardingContext>;
}
