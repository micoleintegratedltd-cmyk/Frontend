import { lazy } from 'react';

// Lazy-loaded so each route downloads only its own code.

export const HomePage = lazy(() => import('@/pages/shared/HomePage'));
export const NotFoundPage = lazy(() => import('@/pages/shared/NotFoundPage'));
