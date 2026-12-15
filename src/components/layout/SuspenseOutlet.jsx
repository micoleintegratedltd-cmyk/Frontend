import { Suspense } from 'react';
import { Outlet } from 'react-router';
import PageLoader from './PageLoader';

/** <Outlet /> for lazy-loaded pages: shows a spinner while the page's code downloads. */
export default function SuspenseOutlet() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}
