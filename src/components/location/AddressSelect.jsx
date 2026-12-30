import { useId, useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import { Button, Field, Select } from '@/components/ui';
import { addressOption } from '@/utils/addresses';
import AddAddressModal from './AddAddressModal';

const NEW = 'new-address';

/** Saved addresses plus "Add a new address", which selects the new one once saved. */
export default function AddressSelect({
  label = 'Service address',
  addresses,
  value,
  onChange,
  onAdded,
  error,
}) {
  const [adding, setAdding] = useState(0); // a new key per opening starts the form empty
  const buttonId = useId();

  const handleSaved = (address) => {
    const option = addressOption(address);
    onAdded(option);
    onChange(option.value);
    setAdding(0);
  };

  return (
    <>
      {addresses.length === 0 ? (
        <Field label={label} htmlFor={buttonId} error={error}>
          <Button
            id={buttonId}
            variant="outline"
            fullWidth
            leftIcon={<Plus />}
            onClick={() => setAdding(Date.now())}
            className="justify-start"
          >
            Add a new address
          </Button>
        </Field>
      ) : (
        <Select
          label={label}
          placeholder="Choose an address"
          leftIcon={<MapPin />}
          value={value}
          onChange={(event) => {
            if (event.target.value === NEW) setAdding(Date.now());
            else onChange(event.target.value);
          }}
          error={error}
        >
          {addresses.map((address) => (
            <option key={address.value} value={address.value}>
              {address.label}
            </option>
          ))}
          <option value={NEW}>+ Add a new address</option>
        </Select>
      )}
      {adding > 0 && (
        <AddAddressModal
          key={adding}
          open
          first={addresses.length === 0}
          onClose={() => setAdding(0)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
