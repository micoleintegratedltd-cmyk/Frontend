import { TextLink } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

export default function HelpLink() {
  return (
    <p className="text-base text-muted">
      Need help? <TextLink to={ROUTES.support}>Contact support</TextLink>
    </p>
  );
}
