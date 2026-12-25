import { useState } from 'react';
import { saveProvider, unsaveProvider } from '@/services/providerService';
import { errorMessage } from '@/utils/errors';

/** `toggle` resolves to the new saved value, or null when the request failed. */
export function useSaveProvider(id, initialSaved) {
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const toggle = async () => {
    setBusy(true);
    setError('');
    try {
      const result = await (saved ? unsaveProvider(id) : saveProvider(id));
      setSaved(result.saved);
      return result.saved;
    } catch (requestError) {
      setError(errorMessage(requestError));
      return null;
    } finally {
      setBusy(false);
    }
  };

  return { saved, busy, error, toggle };
}
