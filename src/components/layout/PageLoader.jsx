import { Spinner } from '@/components/ui';

/** Centred spinner shown while a page (or its code) is loading. */
export default function PageLoader() {
  return (
    <div className="flex justify-center py-20 text-primary">
      <Spinner size="lg" label="Loading page" />
    </div>
  );
}
