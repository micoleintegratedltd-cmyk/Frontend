import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import LocationFields from '@/components/onboarding/LocationFields';
import OnboardingStep from '@/components/onboarding/OnboardingStep';
import { validateLocation } from '@/components/onboarding/validateLocation';
import { Alert, Breadcrumbs, Checkbox, Chip, TextLink } from '@/components/ui';
import { EMPTY_ADDRESS } from '@/constants/addresses';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getAccountSettings, saveAddress } from '@/services/accountService';
import { hasErrors } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

function AddressForm({ initial, data }) {
  const navigate = useNavigate();
  const [address, setAddress] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const isNew = !initial.id;
  // The only address is always the default.
  const onlyOne = data.settings.addresses.length === (isNew ? 0 : 1);

  const set = (changes) => {
    setAddress((current) => ({ ...current, ...changes }));
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(changes).map((key) => [key, ''])),
    }));
  };

  const save = async () => {
    const nextErrors = validateLocation(address);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    setSaving(true);
    setSaveError('');
    try {
      await saveAddress({ ...address, default: address.default || onlyOne });
      navigate(ROUTES.accountAddresses, { state: { saved: address.label } });
    } catch (error) {
      setSaveError(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <OnboardingStep
      title={isNew ? 'Add an address' : `Edit ${address.label.toLowerCase()} address`}
      intro="Providers only see your exact address after you confirm a booking."
      back={ROUTES.accountAddresses}
      onContinue={save}
      continueLabel="Save address"
      saving={saving}
      error={saveError}
    >
      <LocationFields location={address} errors={errors} onChange={set}>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-label text-ink">Label</legend>
          <div className="flex flex-wrap gap-2.5">
            {data.addressLabels.map((label) => (
              <Chip key={label} selected={address.label === label} onClick={() => set({ label })}>
                {label}
              </Chip>
            ))}
          </div>
        </fieldset>
        {!onlyOne && (
          <Checkbox
            checked={address.default}
            disabled={initial.default}
            onChange={(event) => set({ default: event.target.checked })}
          >
            Use this address for new projects (default)
          </Checkbox>
        )}
      </LocationFields>
    </OnboardingStep>
  );
}

/** Account · Add or edit a saved address (the location fields). */
export default function AddressFormPage() {
  const { addressId } = useParams();
  const { data, error } = useServiceData(getAccountSettings);
  const initial = addressId
    ? data?.settings.addresses.find((address) => address.id === addressId)
    : EMPTY_ADDRESS;

  if ((error && !data) || (data && !initial)) {
    return (
      <Alert variant="danger" title="We couldn’t find this address">
        {errorMessage(error, 'It may have been removed.')}{' '}
        <TextLink to={ROUTES.accountAddresses}>Back to addresses</TextLink>
      </Alert>
    );
  }
  if (!data) return <PageLoader />;

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs
        items={[
          { label: 'Account', to: ROUTES.account },
          { label: 'Addresses', to: ROUTES.accountAddresses },
          { label: addressId ? initial.label : 'New address' },
        ]}
      />
      <AddressForm key={addressId ?? 'new'} initial={initial} data={data} />
    </div>
  );
}
