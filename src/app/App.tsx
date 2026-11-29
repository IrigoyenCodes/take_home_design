import { QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { QueueScreen } from '../features/barra/QueueScreen';
import { HomeScreen } from '../features/cliente/HomeScreen';
import { TrackingScreen } from '../features/cliente/TrackingScreen';
import { createQueryClient } from '../queries/client';
import { LiveRegion } from '../ui/LiveRegion';
import { Toaster } from '../ui/Toaster';
import { NotFoundScreen } from './NotFoundScreen';

const queryClient = createQueryClient();

const router = createBrowserRouter([
  { path: '/', element: <HomeScreen /> },
  { path: '/pedido/:id', element: <TrackingScreen /> },
  { path: '/barra', element: <QueueScreen /> },
  { path: '*', element: <NotFoundScreen /> },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
      <LiveRegion />
    </QueryClientProvider>
  );
}
