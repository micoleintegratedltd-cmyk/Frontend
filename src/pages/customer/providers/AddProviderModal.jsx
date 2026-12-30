import { Plus } from 'lucide-react';
import { AppImage, Button, IconBadge, Modal } from '@/components/ui';
import { formatCurrency } from '@/utils/format';

/** "Add provider": pick one more provider to compare. */
export default function AddProviderModal({ open, suggestions, onAdd, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={<IconBadge icon={<Plus />} />}
      title="Add a provider to compare"
    >
      {suggestions.length === 0 ? (
        <p>There are no more providers to add.</p>
      ) : (
        <ul className="flex max-h-96 flex-col gap-3 overflow-y-auto">
          {suggestions.map((provider) => (
            <li
              key={provider.id}
              className="flex items-center gap-3 rounded-lg border border-border p-3"
            >
              <AppImage src={provider.image} alt="" className="size-11 shrink-0 rounded-full" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold text-ink">{provider.name}</span>
                <span className="text-sm text-muted">
                  ★ {provider.rating} · From {formatCurrency(provider.priceFrom)}
                </span>
              </span>
              <Button
                variant="soft"
                size="sm"
                aria-label={`Add ${provider.name}`}
                onClick={() => onAdd(provider.id)}
              >
                Add
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
