import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'motion/react';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { QueueScreen } from '../features/barra/QueueScreen';
import { FavoriteEditScreen } from '../features/cliente/FavoriteEditScreen';
import { HomeScreen } from '../features/cliente/HomeScreen';
import { LocationScreen } from '../features/cliente/LocationScreen';
import { MenuScreen } from '../features/cliente/MenuScreen';
import { QuizScreen } from '../features/cliente/QuizScreen';
import { TrackingScreen } from '../features/cliente/TrackingScreen';
import { motionTokens } from '../lib/motion';
import { createQueryClient } from '../queries/client';
import { LiveRegion } from '../ui/LiveRegion';
import { Toaster } from '../ui/Toaster';
import { NotFoundScreen } from './NotFoundScreen';

const queryClient = createQueryClient();

const router = createBrowserRouter([
  { path: '/', element: <HomeScreen /> },
  { path: '/menu', element: <MenuScreen /> },
  { path: '/sucursal', element: <LocationScreen /> },
  { path: '/hoy', element: <QuizScreen /> },
  { path: '/favoritos/:id', element: <FavoriteEditScreen /> },
  { path: '/pedido/:id', element: <TrackingScreen /> },
  { path: '/barra', element: <QueueScreen /> },
  { path: '*', element: <NotFoundScreen /> },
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
