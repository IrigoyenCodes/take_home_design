import { useParams } from 'react-router';
import { RoutePlaceholder } from '../../app/RoutePlaceholder';

export function TrackingScreen() {
  const { id } = useParams();

  return (
    <RoutePlaceholder title={`Pedido #${id ?? ''}`}>
      Aquí vas a seguir tu pedido: recibido, preparando y listo para recoger.
    </RoutePlaceholder>
  );
}
