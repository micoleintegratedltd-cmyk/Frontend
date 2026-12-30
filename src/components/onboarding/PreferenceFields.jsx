import { Briefcase, Store, User } from 'lucide-react';
import { Chip, ChoiceCard } from '@/components/ui';
import OnboardingSection from './OnboardingSection';

const PROVIDER_ICONS = { artisan: <User />, 'sole-business': <Store />, agency: <Briefcase /> };

const toggle = (list, value) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

export default function PreferenceFields({ preferences, options, onChange }) {
  return (
    <>
      <OnboardingSection title="Preferred categories">
        <div className="flex flex-wrap gap-2.5">
          {options.categories.map((category) => (
            <Chip
              key={category.value}
              selected={preferences.categories.includes(category.value)}
              onClick={() =>
                onChange({ categories: toggle(preferences.categories, category.value) })
              }
            >
              {category.label}
            </Chip>
          ))}
        </div>
      </OnboardingSection>

      <OnboardingSection title="Who would you like to hire?">
        <div className="grid gap-4 md:grid-cols-3">
          {options.providerTypes.map((type) => (
            <ChoiceCard
              key={type.value}
              type="checkbox"
              icon={PROVIDER_ICONS[type.value]}
              title={type.label}
              description={type.description}
              checked={preferences.providerTypes.includes(type.value)}
              onChange={() =>
                onChange({ providerTypes: toggle(preferences.providerTypes, type.value) })
              }
            />
          ))}
        </div>
      </OnboardingSection>

      <OnboardingSection title="Typical budget range (optional)">
        <div className="flex flex-wrap gap-2.5">
          {options.budgets.map((budget) => (
            <Chip
              key={budget.value}
              selected={preferences.budget === budget.value}
              onClick={() =>
                onChange({ budget: preferences.budget === budget.value ? null : budget.value })
              }
            >
              {budget.label}
            </Chip>
          ))}
        </div>
      </OnboardingSection>
    </>
  );
}
