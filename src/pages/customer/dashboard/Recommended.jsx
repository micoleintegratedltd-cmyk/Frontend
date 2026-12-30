import { ArrowRight } from 'lucide-react';
import ProviderTile from '@/components/marketplace/ProviderTile';
import { TextLink } from '@/components/ui';
import { ROUTES } from '@/routes/paths';
import Panel from '@/components/dashboard/Panel';

/** "Recommended for you" providers. */
export default function Recommended({ providers }) {
  return (
    <Panel
      title="Recommended for you"
      action={
        <TextLink to={ROUTES.discover} rightIcon={<ArrowRight />}>
          See more
        </TextLink>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {providers.map((provider) => (
          <ProviderTile key={provider.id} provider={provider} />
        ))}
      </div>
    </Panel>
  );
}
