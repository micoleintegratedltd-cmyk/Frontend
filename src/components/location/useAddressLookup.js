import { useCallback, useRef } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { addressFromGoogle } from '@/utils/googleAddress';

// Address types Google returns for a spot with a street number, preferred over areas.
const STREET_TYPES = ['street_address', 'premise', 'subpremise', 'route'];

/** Inside <MapsProvider>; the functions are null until the Google libraries load. */
export function useAddressLookup() {
  const geocoding = useMapsLibrary('geocoding');
  const places = useMapsLibrary('places');
  // One session per search, so Google bills the suggestions and the pick as one lookup.
  const session = useRef(null);

  const reverse = useCallback(
    async (coords) => {
      const { results } = await new geocoding.Geocoder().geocode({ location: coords });
      const best =
        results.find((result) => result.types.some((type) => STREET_TYPES.includes(type))) ??
        results[0];
      if (!best) throw new Error('No address found here');
      return addressFromGoogle(best.address_components);
    },
    [geocoding],
  );

  const suggest = useCallback(
    async (input) => {
      session.current ??= new places.AutocompleteSessionToken();
      const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input,
        includedRegionCodes: ['ng'],
        sessionToken: session.current,
      });
      return suggestions
        .map((suggestion) => suggestion.placePrediction)
        .filter(Boolean)
        .map((prediction) => ({
          value: prediction.placeId,
          label: prediction.mainText?.text ?? prediction.text.text,
          description: prediction.secondaryText?.text ?? '',
          prediction,
        }));
    },
    [places],
  );

  const details = useCallback(async ({ prediction }) => {
    const place = prediction.toPlace();
    await place.fetchFields({ fields: ['addressComponents', 'location'] });
    session.current = null;
    return {
      ...addressFromGoogle(place.addressComponents),
      coords: place.location?.toJSON() ?? null,
    };
  }, []);

  return {
    reverse: geocoding ? reverse : null,
    suggest: places ? suggest : null,
    details,
  };
}
