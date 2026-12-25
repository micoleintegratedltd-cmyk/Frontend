import { useState } from 'react';
import { createPortal } from 'react-dom';
import { MapPin } from 'lucide-react';
import LocationFields from '@/components/onboarding/LocationFields';
import { validateLocation } from '@/components/onboarding/validateLocation';
import { Alert, Button, Checkbox, Chip, IconBadge, Modal } from '@/components/ui';
import { ADDRESS_LABELS, EMPTY_ADDRESS } from '@/constants/addresses';
import { saveAddress } from '@/services/accountService';
import { hasErrors } from '@/utils/validation';
import { errorMessage } from '@/utils/errors';

/** `first` makes it the default address. Mount with a new `key` to start empty. */
export default function AddAddressModal({ open, first = false, onClose, onSaved }) {
  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ saving: false, error: '' });

  const set = (changes) => {
    setAddress((current) => ({ ...current, ...changes }));
    setErrors((current) => ({
      ...current,
      ...Object.fromEntries(Object.keys(changes).map((key) => [key, ''])),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    event.stopPropagation(); // React passes events up through the portal to the page's own form
    const nextErrors = validateLocation(address);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    setState({ saving: true, error: '' });
    try {
      const saved = await saveAddress({ ...address, default: address.default || first });
      onSaved(saved);
    } catch (error) {
      setState({ saving: false, error: errorMessage(error) });
    }
  };

  // In <body>: the page's form around the picker can't hold a second form.
  return createPortal(
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<MapPin />} />}
      title="Add a new address"
      description="Providers only see your exact address after you confirm a booking."
    >
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
        <LocationFields compact location={address} errors={errors} onChange={set}>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-label text-ink">Label</legend>
            <div className="flex flex-wrap gap-2.5">
              {ADDRESS_LABELS.map((label) => (
                <Chip key={label} selected={address.label === label} onClick={() => set({ label })}>
                  {label}
                </Chip>
              ))}
            </div>
          </fieldset>
        </LocationFields>
        {!first && (
          <Checkbox
            checked={address.default}
            onChange={(event) => set({ default: event.target.checked })}
          >
            Use this address for new projects (default)
          </Checkbox>
        )}
        {state.error && (
          <Alert variant="danger" title="We couldn’t save this address">
            {state.error}
          </Alert>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" disabled={state.saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={state.saving}>
            Save address
          </Button>
        </div>
      </form>
    </Modal>,
    document.body,
  );
}
