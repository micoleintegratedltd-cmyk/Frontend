import { useState } from 'react';
import { MapPin, Pencil, Plus } from 'lucide-react';
import { useLocation } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import { Alert, Breadcrumbs, Button, Card, LoadError, StatusPill, TextLink } from '@/components/ui';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { deleteAddress, getAccountSettings, setDefaultAddress } from '@/services/accountService';
import { cityName, stateLabel } from '@/constants/nigeria';
import { addressUrl } from '@/utils/accountLinks';
import { errorMessage } from '@/utils/errors';

const placeOf = (address) =>
  [address.address, cityName(address.state, address.city), stateLabel(address.state)]
    .filter(Boolean)
    .join(', ');

function AddressCard({ address, busy, onDefault, onRemove }) {
  return (
    <li>
      <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-primary-soft text-primary">
          <MapPin className="size-5" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-ink">{address.label}</span>
            {address.default && (
              <StatusPill size="sm" tone="success">
                Default
              </StatusPill>
            )}
          </span>
          <span className="text-sm text-body">{placeOf(address)}</span>
          {address.landmark && <span className="text-sm text-muted">{address.landmark}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!address.default && (
            <Button variant="ghost" size="sm" disabled={busy} onClick={onDefault}>
              Make default
            </Button>
          )}
          <Button to={addressUrl(address.id)} variant="secondary" size="sm" leftIcon={<Pencil />}>
            Edit
          </Button>
          <Button variant="danger-soft" size="sm" disabled={busy} onClick={onRemove}>
            Remove
          </Button>
        </div>
      </Card>
    </li>
  );
}

/** Account · Saved addresses: the default is used for new projects. */
export default function AddressesPage() {
  const { data, error, reload } = useServiceData(getAccountSettings);
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (error && !data) {
    return (
      <LoadError title="We couldn’t load your addresses" error={error}>
        <TextLink to={ROUTES.account}>Back to account</TextLink>
      </LoadError>
    );
  }
  if (!data) return <PageLoader />;

  const act = async (action) => {
    setBusy(true);
    setActionError('');
    try {
      await action();
      reload();
    } catch (failed) {
      setActionError(errorMessage(failed));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Breadcrumbs items={[{ label: 'Account', to: ROUTES.account }, { label: 'Addresses' }]} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl sm:text-h1">Addresses</h1>
          <p>Where providers come to. Your default address is used for new projects.</p>
        </div>
        <Button to={addressUrl()} leftIcon={<Plus />} className="self-start sm:self-auto">
          Add address
        </Button>
      </div>
      {state?.saved && (
        <Alert variant="success" title="Address saved">
          {state.saved} is ready to use.
        </Alert>
      )}
      {actionError && (
        <Alert variant="danger" title="We couldn’t change that">
          {actionError}
        </Alert>
      )}
      {data.settings.addresses.length === 0 && (
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <MapPin className="size-6" aria-hidden="true" />
          </span>
          <h2 className="text-lead font-bold text-ink">No saved addresses yet</h2>
          <p className="max-w-110 text-sm">
            Add where providers should come to. You need one before you can post a project.
          </p>
          <Button to={addressUrl()} leftIcon={<Plus />}>
            Add a new address
          </Button>
        </Card>
      )}
      <ul className="flex flex-col gap-4">
        {data.settings.addresses.map((address) => (
          <AddressCard
            key={address.id}
            address={address}
            busy={busy}
            onDefault={() => act(() => setDefaultAddress({ id: address.id }))}
            onRemove={() => act(() => deleteAddress({ id: address.id }))}
          />
        ))}
      </ul>
    </div>
  );
}
