import { useEffect } from 'react';
import { RotateCw } from 'lucide-react';
import Alert from './Alert';
import Button from './Button';
import { logError } from '@/utils/errors';

const KNOWN = {
  403: 'Your account doesn’t have access to this page.',
  404: 'It may have been moved or deleted.',
};

/** Retry runs `onRetry`, else `error.retry`, else reloads. The error goes to the console. */
export default function LoadError({
  title = 'We couldn’t load this page',
  error,
  onRetry,
  className,
  children,
}) {
  useEffect(() => {
    logError(error);
  }, [error]);

  const known = KNOWN[error?.status];
  const retry = onRetry ?? error?.retry ?? (() => window.location.reload());

  return (
    <Alert variant="danger" title={title} className={className}>
      <div className="flex flex-col items-start gap-3">
        <p>{known ?? 'Something went wrong loading this page. Try again.'}</p>
        <div className="flex flex-wrap items-center gap-4">
          {!known && (
            <Button variant="secondary" size="sm" leftIcon={<RotateCw />} onClick={retry}>
              Retry
            </Button>
          )}
          {children}
        </div>
      </div>
    </Alert>
  );
}
