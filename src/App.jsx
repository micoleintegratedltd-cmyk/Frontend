import { RouterProvider } from 'react-router';
import AppConfigProvider from '@/context/AppConfigProvider';
import { router } from '@/routes';

export default function App() {
  return (
    <AppConfigProvider>
      <RouterProvider router={router} />
    </AppConfigProvider>
  );
}
