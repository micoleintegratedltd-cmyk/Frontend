import { ArrowLeft, SearchX } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button, IconBadge } from '@/components/ui';
import { ROUTES } from '@/routes/paths';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-gutter py-section text-center">
      <IconBadge icon={<SearchX />} />
      <h1 className="mt-6">Page not found</h1>
      <p className="mt-2">The page you're looking for doesn't exist or has been moved.</p>
      <Button className="mt-8" leftIcon={<ArrowLeft />} onClick={() => navigate(ROUTES.home)}>
        Back to home
      </Button>
    </section>
  );
}
