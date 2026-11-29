import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { QueueScreen } from '../features/barra/QueueScreen';
import { HomeScreen } from '../features/cliente/HomeScreen';
import { TrackingScreen } from '../features/cliente/TrackingScreen';
import { NotFoundScreen } from './NotFoundScreen';

const router = createBrowserRouter([
  { path: '/', element: <HomeScreen /> },
  { path: '/pedido/:id', element: <TrackingScreen /> },
  { path: '/barra', element: <QueueScreen /> },
  { path: '*', element: <NotFoundScreen /> },
]);

export function App() {
  return <RouterProvider router={router} />;
}
