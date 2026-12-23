import { Spinner } from '@/components/ui';

export default function PageLoader() {
  return (
    <div className="flex justify-center py-20 text-primary">
      <Spinner size="lg" label="Loading page" />
    </div>
  );
}
