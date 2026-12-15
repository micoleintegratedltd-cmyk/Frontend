import { createBrowserRouter } from 'react-router';
import SuspenseOutlet from '@/components/layout/SuspenseOutlet';
import { HomePage, NotFoundPage } from './pages';
import { ROUTES } from './paths';

export const router = createBrowserRouter([
  {
    element: <SuspenseOutlet />,
    children: [
      { path: ROUTES.home, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
