import { useState } from 'react';
import { Breadcrumbs, Button, Card, Chip, CurrencyInput } from '@/components/ui';
import { FILTER_GROUPS, RESULT_LIMIT } from '@/constants/searchFilters';
import { FILTER_KEYS } from '@/utils/searchParams';

const EMPTY = Object.fromEntries(FILTER_KEYS.map((key) => [key, '']));

function toggleInList(list, value) {
  const values = list ? list.split(',') : [];
  return (
    values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
  ).join(',');
}

function ChipGroup({ group, value, onChange }) {
  const selected = group.multi ? value.split(',') : [value];
  return (
    <div role="group" aria-label={group.title} className="flex flex-wrap gap-2">
      {group.options.map((option) => (
        <Chip
          key={option.label}
          selected={selected.includes(option.value)}
          onClick={() => onChange(group.multi ? toggleInList(value, option.value) : option.value)}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  );
}

/** Filter providers. Edits a copy of `filters`; nothing changes until Apply. */
export default function FiltersPanel({ filters, resultsUrl, onApply, onCancel }) {
  const [draft, setDraft] = useState(filters);
  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const priceError =
    draft.min && draft.max && Number(draft.min) > Number(draft.max)
      ? 'Max must be higher than min.'
      : '';

  return (
    <div className="flex flex-col">
      <Breadcrumbs items={[{ label: 'Search results', to: resultsUrl }, { label: 'Filters' }]} />
      <div className="mt-8 flex flex-col gap-2 sm:mt-15">
        <h1 className="text-3xl">Filter providers</h1>
        <p>Narrow down to the providers that fit your job.</p>
      </div>
      <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {FILTER_GROUPS.map((group) => (
            <Card
              key={group.key}
              as="section"
              rounded="xl"
              className="flex flex-col gap-3 p-5 sm:p-6"
            >
              <h2 className="text-lead font-bold text-ink">{group.title}</h2>
              {group.key === 'price' ? (
                <div className="grid grid-cols-2 gap-4">
                  <CurrencyInput
                    label="Min"
                    placeholder="₦10,000"
                    value={draft.min}
                    onChange={(value) => set('min', value)}
                  />
                  <CurrencyInput
                    label="Max"
                    placeholder="₦60,000"
                    value={draft.max}
                    error={priceError}
                    onChange={(value) => set('max', value)}
                  />
                </div>
              ) : (
                <ChipGroup
                  group={group}
                  value={draft[group.key]}
                  onChange={(value) => set(group.key, value)}
                />
              )}
            </Card>
          ))}
        </div>

        <Card
          as="aside"
          rounded="xl"
          className="flex flex-col items-start gap-3 p-5 sm:p-6 lg:sticky lg:top-24 lg:w-95"
        >
          <h2 className="text-lead font-bold text-ink">
            We’ll show the top {RESULT_LIMIT} matches
          </h2>
          <Button fullWidth disabled={Boolean(priceError)} onClick={() => onApply(draft)}>
            Apply filters
          </Button>
          <Button variant="secondary" fullWidth onClick={() => setDraft(EMPTY)}>
            Reset all
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        </Card>
      </div>
    </div>
  );
}
