import { Suspense } from 'react';
import { Outlet } from 'react-router';
import PageLoader from './PageLoader';

export default function SuspenseOutlet() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}
