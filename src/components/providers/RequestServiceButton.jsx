import { generatePath } from 'react-router';
import { Button } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

/** Opens the request form for a provider. Takes every Button prop. */
export default function RequestServiceButton({
  provider,
  children = 'Request a service',
  ...props
}) {
  return (
    <Button to={generatePath(ROUTES.requestService, { id: provider.id })} {...props}>
      {children}
    </Button>
  );
}
