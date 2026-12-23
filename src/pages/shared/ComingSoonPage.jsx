import { ArrowLeft, Hammer } from 'lucide-react';
import { Button, Card, IconBadge } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

export default function ComingSoonPage({ title, homeTo = ROUTES.dashboard }) {
  return (
    <Card className="mx-auto flex max-w-140 flex-col items-center gap-4 px-6 py-12 text-center sm:px-10">
      <IconBadge icon={<Hammer />} round />
      <h1 className="text-3xl">{title}</h1>
      <p>We’re still building this page. It’s coming soon.</p>
      {homeTo && (
        <Button to={homeTo} variant="secondary" leftIcon={<ArrowLeft />} className="mt-2">
          Back to home
        </Button>
      )}
    </Card>
  );
}
