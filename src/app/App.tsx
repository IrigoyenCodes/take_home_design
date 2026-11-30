import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { motionTokens } from '../lib/motion';
import { createQueryClient } from '../queries/client';
import { LiveRegion } from '../ui/LiveRegion';
import { Toaster } from '../ui/Toaster';
import { BootScreen } from './BootScreen';

const queryClient = createQueryClient();

// Every screen is its own chunk: the phone downloads the menu, not the barra (or the map).
const router = createBrowserRouter([
  {
    hydrateFallbackElement: <BootScreen />,
    children: [
      {
        path: '/',
        lazy: () =>
          import('../features/cliente/HomeScreen').then((m) => ({ Component: m.HomeScreen })),
      },
      {
        path: '/menu',
        lazy: () =>
          import('../features/cliente/MenuScreen').then((m) => ({ Component: m.MenuScreen })),
      },
      {
        path: '/sucursal',
        lazy: () =>
          import('../features/cliente/LocationScreen').then((m) => ({
            Component: m.LocationScreen,
          })),
      },
      {
        path: '/hoy',
        lazy: () =>
          import('../features/cliente/QuizScreen').then((m) => ({ Component: m.QuizScreen })),
      },
      {
        path: '/favoritos/:id',
        lazy: () =>
          import('../features/cliente/FavoriteEditScreen').then((m) => ({
            Component: m.FavoriteEditScreen,
          })),
      },
      {
        path: '/pedido/:id',
        lazy: () =>
          import('../features/cliente/TrackingScreen').then((m) => ({
            Component: m.TrackingScreen,
          })),
      },
      {
        path: '/barra',
        lazy: () =>
          import('../features/barra/QueueScreen').then((m) => ({ Component: m.QueueScreen })),
      },
      {
        path: '*',
        lazy: () => import('./NotFoundScreen').then((m) => ({ Component: m.NotFoundScreen })),
      },
    ],
  },
]);

export function App() {
  const { base, easeOut } = motionTokens();
  return (
    <QueryClientProvider client={queryClient}>
      {/* reducedMotion="user": transforms and layout animations turn off; opacity stays. */}
      <MotionConfig reducedMotion="user" transition={{ duration: base, ease: easeOut }}>
        <RouterProvider router={router} />
        <Toaster />
        <LiveRegion />
      </MotionConfig>
    </QueryClientProvider>
  );
}
