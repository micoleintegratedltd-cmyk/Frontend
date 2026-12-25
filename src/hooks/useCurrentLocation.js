import { useState } from 'react';

/** `onFound({ lat, lng })`; `error` is a message to show when it fails. */
export function useCurrentLocation(onFound) {
  const [locating, setLocating] = useState(false);
  const [located, setLocated] = useState(false);
  const [error, setError] = useState('');

  const locate = () => {
    if (!navigator.geolocation) {
      setError('Your browser can’t share your location. Enter your address instead.');
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setLocated(true);
        onFound({ lat: coords.latitude, lng: coords.longitude });
      },
      (failure) => {
        setLocating(false);
        setError(
          failure.code === failure.PERMISSION_DENIED
            ? 'Location access is blocked. Allow it in your browser settings, or enter your address.'
            : 'We couldn’t get your location. Enter your address instead.',
        );
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  return { locate, locating, located, error };
}
