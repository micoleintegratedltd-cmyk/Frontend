import { createBrowserRouter } from 'react-router';
import SuspenseOutlet from '@/components/layout/SuspenseOutlet';
import { HomePage, NotFoundPage } from './pages';
import { ROUTES } from './paths';

/**
 * Every route in the app is defined here. Pages are lazy-loaded (see pages.jsx), so the
 * top-level route renders SuspenseOutlet to show a spinner while a page's code downloads.
 */
export const router = createBrowserRouter([
  {
    element: <SuspenseOutlet />,
    children: [
      { path: ROUTES.home, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
