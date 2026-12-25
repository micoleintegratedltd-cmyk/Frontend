import { useEffect, useRef, useState } from 'react';
import { ChevronDown, House, MapPin } from 'lucide-react';
import LocationMap from '@/components/location/LocationMap';
import MapsProvider from '@/components/location/MapsProvider';
import { useAddressLookup } from '@/components/location/useAddressLookup';
import { Alert, Button, ComboBox, Input, Select } from '@/components/ui';
import { HAS_GOOGLE_MAPS } from '@/constants/maps';
import { NIGERIA_STATES, cityName, citiesOf, stateLabel } from '@/constants/nigeria';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import OnboardingSection from './OnboardingSection';

const NOT_FOUND = 'We couldn’t look up the address for this spot. Type it in, or move the pin.';
const MAX_CITIES = 60;

const toOption = (name) => ({ value: name, label: name });

/** The state's cities that match what was typed (all of them once one is chosen). */
function cityOptions(state, typed) {
  const names = citiesOf(state);
  const query = typed.trim().toLowerCase();
  if (!query || names.includes(typed)) return names.slice(0, MAX_CITIES).map(toOption);
  return names
    .filter((name) => name.toLowerCase().includes(query))
    .slice(0, MAX_CITIES)
    .map(toOption);
}

/** Address suggestions for the typed street, newest request wins. */
function useSuggestions(suggest, text, enabled) {
  const [result, setResult] = useState({ text: '', options: [] });
  const latest = useRef('');

  useEffect(() => {
    const query = text.trim();
    if (!suggest || !enabled || query.length < 3) return undefined;
    latest.current = query;
    const timer = setTimeout(() => {
      suggest(query)
        .then((options) => latest.current === query && setResult({ text: query, options }))
        .catch(() => latest.current === query && setResult({ text: query, options: [] }));
    }, 300);
    return () => clearTimeout(timer);
  }, [suggest, text, enabled]);

  return enabled && text.trim().length >= 3 ? result.options : [];
}

function Fields({ location, errors, onChange, compact, lookup, children }) {
  // What the person last changed by hand ('area' | 'address'): only that moves the map; filled-in ones keep their pin.
  const [edited, setEdited] = useState(null);
  const [finding, setFinding] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const suggestions = useSuggestions(lookup?.suggest, location.address, edited === 'address');

  const city = cityName(location.state, location.city);
  const mapLabel =
    [city, stateLabel(location.state)].filter(Boolean).join(', ') || 'Choose your area';
  const mapAddress = edited
    ? [location.address.trim(), city, stateLabel(location.state), 'Nigeria']
        .filter(Boolean)
        .join(', ')
    : '';

  // Fills the fields from Google, keeping what it didn't find (and always the landmark).
  const fill = (found) => {
    const state = found.state || location.state;
    onChange({
      state,
      city: found.city || (state === location.state ? location.city : ''),
      address: found.address || location.address,
      ...(found.coords && { coords: found.coords }),
    });
    setEdited(null);
  };

  const lookUp = async (coords) => {
    setEdited(null);
    setLookupError('');
    if (!lookup?.reverse) return;
    setFinding(true);
    try {
      fill(await lookup.reverse(coords));
    } catch {
      setLookupError(NOT_FOUND);
    } finally {
      setFinding(false);
    }
  };

  const {
    locate,
    locating,
    located,
    error: locateError,
  } = useCurrentLocation((coords) => {
    onChange({ coords });
    lookUp(coords);
  });

  const pickSuggestion = async (suggestion) => {
    setLookupError('');
    setFinding(true);
    try {
      fill(await lookup.details(suggestion));
    } catch {
      onChange({ address: suggestion.label });
      setLookupError(NOT_FOUND);
    } finally {
      setFinding(false);
    }
  };

  const addressProps = {
    label: 'Exact address',
    leftIcon: <House />,
    placeholder: 'House number and street',
    value: location.address,
    error: errors.address,
  };

  const fields = (
    <>
      {children}
      <Button
        variant="secondary"
        fullWidth
        leftIcon={<MapPin />}
        loading={locating || finding}
        onClick={locate}
      >
        {located ? 'Location shared · use again' : 'Use my current location'}
      </Button>
      {(locateError || lookupError) && (
        <p role="alert" className="-mt-2 text-sm text-danger">
          {locateError || lookupError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="State"
          placeholder="Choose a state"
          options={NIGERIA_STATES}
          value={location.state}
          onChange={(event) => {
            onChange({ state: event.target.value, city: '' });
            setEdited('area');
          }}
          error={errors.state}
        />
        <ComboBox
          label="City / area"
          placeholder={location.state ? 'Search or type your area' : 'Choose a state first'}
          rightIcon={<ChevronDown />}
          value={city}
          onChange={(text) => {
            onChange({ city: text });
            setEdited('area');
          }}
          options={cityOptions(location.state, city)}
          onSelect={(option) => {
            onChange({ city: option.value });
            setEdited('area');
          }}
          emptyText="Not in the list? Keep typing to use your own."
          disabled={!location.state}
          error={errors.city}
        />
      </div>
      {lookup?.suggest ? (
        <ComboBox
          {...addressProps}
          onChange={(text) => {
            onChange({ address: text });
            setEdited('address');
          }}
          options={suggestions}
          onSelect={pickSuggestion}
        />
      ) : (
        <Input
          {...addressProps}
          onChange={(event) => {
            onChange({ address: event.target.value });
            setEdited('address');
          }}
          autoComplete="street-address"
        />
      )}
      <Input
        label="Landmark (optional)"
        leftIcon={<MapPin />}
        placeholder="Opposite Mega Plaza"
        value={location.landmark}
        onChange={(event) => onChange({ landmark: event.target.value })}
      />
    </>
  );

  const map = (
    <div className="flex flex-col gap-2">
      <LocationMap
        address={mapAddress}
        coords={location.coords}
        label={mapLabel}
        size={compact ? 'sm' : 'md'}
        onCoordsChange={(coords) => onChange({ coords })}
        onPinMove={lookUp}
      />
      {HAS_GOOGLE_MAPS && location.coords && (
        <p className="text-sm text-muted">
          Drag the pin to your exact gate or entrance. We update the address to match.
        </p>
      )}
    </div>
  );

  if (compact) {
    return (
      <div className="flex flex-col gap-4">
        {fields}
        {map}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      <OnboardingSection className="lg:col-span-7" contentClassName="flex flex-col gap-4">
        {fields}
      </OnboardingSection>
      <div className="flex flex-col gap-5 lg:col-span-5">
        {map}
        <Alert variant="info" title="Your address stays private">
          Providers only see your exact address after you confirm a booking.
        </Alert>
      </div>
    </div>
  );
}

function FieldsWithLookup(props) {
  return <Fields {...props} lookup={useAddressLookup()} />;
}

/** Google fills the fields from the pin or a suggestion; the landmark is never overwritten. */
export default function LocationFields({ errors = {}, compact = false, ...props }) {
  if (!HAS_GOOGLE_MAPS)
    return <Fields {...props} errors={errors} compact={compact} lookup={null} />;
  return (
    <MapsProvider>
      <FieldsWithLookup {...props} errors={errors} compact={compact} />
    </MapsProvider>
  );
}
