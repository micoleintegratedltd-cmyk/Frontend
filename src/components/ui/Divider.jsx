import { cn } from '@/utils/cn';

/** Horizontal rule with optional centred text: <Divider>or</Divider> */
export default function Divider({ className, children }) {
  if (!children) return <hr className={cn('border-border', className)} />;

  return (
    <div className={cn('flex items-center gap-4 text-sm text-muted', className)}>
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
