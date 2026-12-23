import { useState } from 'react';
import { useNavigate } from 'react-router';
import { roleHome } from '@/constants/roles';
import { useAppConfig } from '@/hooks/useAppConfig';
import { ROUTES } from '@/routes/paths';
import { AUTH_IS_MOCKED, googleSignIn } from '@/services/authService';
import { requestGoogleIdToken } from '@/utils/googleIdentity';

export function useGoogleSignIn() {
  const navigate = useNavigate();
  const { config } = useAppConfig();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const start = async (role) => {
    if (AUTH_IS_MOCKED) {
      navigate(ROUTES.signupGoogle);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const idToken = await requestGoogleIdToken(config?.googleClientId);
      const result = await googleSignIn({ idToken, role });
      if (result.registration) navigate(ROUTES.signupGoogle);
      else navigate(roleHome(result.user.role), { replace: true });
    } catch (signInError) {
      setError(signInError.message);
    } finally {
      setBusy(false);
    }
  };

  return { start, busy, error };
}
