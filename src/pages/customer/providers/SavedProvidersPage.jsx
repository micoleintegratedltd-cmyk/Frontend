import { useState } from 'react';
import { LayoutGrid, Star } from 'lucide-react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import PageLoader from '@/components/layout/PageLoader';
import ProviderTile from '@/components/marketplace/ProviderTile';
import { Alert, Button, Card, Checkbox, Chip, LoadError } from '@/components/ui';
import { useSaveProvider } from '@/hooks/useSaveProvider';
import { useServiceData } from '@/hooks/useServiceData';
import { ROUTES } from '@/routes/paths';
import { getSavedProviders } from '@/services/providerService';
import { COMPARE_LIMIT, compareUrl } from '@/utils/compare';

/** Filter chips: the categories with saved providers, in saved order. */
function categoriesOf(providers) {
  return [...new Map(providers.map((item) => [item.category, item.categoryLabel]))];
}

function SavedTile({ provider, selected, selectable, onSelect, onRemoved }) {
  const { busy, error, toggle } = useSaveProvider(provider.id, true);
  const handleUnsave = async () => {
    if ((await toggle()) === false) onRemoved();
  };

  return (
    <div className="flex flex-col gap-2">
      <ProviderTile
        provider={provider}
        action={
          <span className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUnsave}
              disabled={busy}
              aria-label={`Remove ${provider.name} from saved`}
              className="flex size-8 cursor-pointer items-center justify-center rounded-sm text-primary hover:bg-primary-soft disabled:opacity-50"
            >
              <Star className="size-4.5 fill-primary" />
            </button>
            <Checkbox
              checked={selected}
              disabled={!selectable}
              onChange={onSelect}
              aria-label={`Select ${provider.name} to compare`}
            />
          </span>
        }
      />
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}

/** Saved providers. `?category=` filters; ticked providers go to Compare. */
export default function SavedProvidersPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const { data: providers, error, reload } = useServiceData(getSavedProviders);
  const [ticked, setTicked] = useState([]);

  const categories = categoriesOf(providers ?? []);
  const category = categories.some(([id]) => id === params.get('category'))
    ? params.get('category')
    : null;
  const visible = (providers ?? []).filter((item) => !category || item.category === category);
  const selected = ticked.filter((id) => providers?.some((item) => item.id === id));
  const canCompare = selected.length >= 2;

  const toggle = (id) =>
    setTicked(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl">Saved providers</h1>
          <p>Providers you’ve saved for later.</p>
        </div>
        <Button
          variant="secondary"
          leftIcon={<LayoutGrid />}
          disabled={!canCompare}
          title={canCompare ? undefined : 'Tick at least 2 providers to compare'}
          onClick={() => navigate(compareUrl(selected))}
        >
          Compare selected
        </Button>
      </div>

      {/* Coming from "Save provider" on a profile (gone again if it is unsaved here). */}
      {providers?.some((item) => item.name === state?.savedName) && (
        <Alert variant="success" title={`${state.savedName} saved`}>
          You can find saved providers here any time.
        </Alert>
      )}
      {error && <LoadError title="We couldn’t load your saved providers" error={error} />}
      {!providers && !error && <PageLoader />}

      {providers?.length === 0 && (
        <Card rounded="xl" className="flex flex-col items-start gap-4 p-6">
          <div>
            <h2 className="text-lead font-bold text-ink">No saved providers yet</h2>
            <p className="mt-1">Tap “Save provider” on a profile to keep it here.</p>
          </div>
          <Button to={ROUTES.discover}>Find a service</Button>
        </Card>
      )}

      {providers?.length > 0 && (
        <>
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
            <Chip selected={!category} onClick={() => setParams({}, { state })}>
              All ({providers.length})
            </Chip>
            {categories.map(([id, label]) => (
              <Chip
                key={id}
                selected={category === id}
                onClick={() => setParams({ category: id }, { state })}
              >
                {label}
              </Chip>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((provider) => (
              <SavedTile
                key={provider.id}
                provider={provider}
                selected={selected.includes(provider.id)}
                selectable={selected.includes(provider.id) || selected.length < COMPARE_LIMIT}
                onSelect={() => toggle(provider.id)}
                onRemoved={reload}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
