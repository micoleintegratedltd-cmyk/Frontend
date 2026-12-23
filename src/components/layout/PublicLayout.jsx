import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { cn } from '@/utils/cn';
import PublicFooter from './PublicFooter';
import PublicHeader from './PublicHeader';

// `ready` = false holds off scrolling to a #section link until the page's data has loaded.
export default function PublicLayout({
  loginStyle,
  footer = false,
  ready = true,
  className,
  children,
}) {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash || !ready) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash, pathname, ready]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <PublicHeader loginStyle={loginStyle} />
      <main className={cn('flex-1', className)}>{children}</main>
      {footer && <PublicFooter />}
    </div>
  );
}
