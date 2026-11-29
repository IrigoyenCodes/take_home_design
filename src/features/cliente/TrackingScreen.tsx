import { useParams } from 'react-router';
import { PlaceholderData } from '../../app/PlaceholderData';
import { RoutePlaceholder } from '../../app/RoutePlaceholder';
import { CUSTOMER_MESSAGE } from '../../domain/status';
import { ApiError } from '../../lib/api';
import { useOrder } from '../../queries/orders';

export function TrackingScreen() {
  const { id = '' } = useParams();
  const order = useOrder(Number(id));
  const notFound = order.error instanceof ApiError && order.error.status === 404;

  return (
    <RoutePlaceholder title={`Pedido #${id}`}>
      <PlaceholderData
        query={order}
        errorText={notFound ? 'No encontramos ese pedido.' : 'No pudimos cargar tu pedido.'}
      >
        {(o) => (
          <p>
            {CUSTOMER_MESSAGE[o.status]}, {o.customer}.
          </p>
        )}
      </PlaceholderData>
    </RoutePlaceholder>
  );
}
