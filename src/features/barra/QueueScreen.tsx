import { useSearchParams } from 'react-router';
import { PlaceholderData } from '../../app/PlaceholderData';
import { RoutePlaceholder } from '../../app/RoutePlaceholder';
import { queueColumns } from '../../domain/queue';
import { QUEUE_COLUMNS, STATUS_LABEL } from '../../domain/status';
import type { LocationId } from '../../domain/types';
import { useOrdersAt } from '../../queries/orders';

const LOCATION_IDS: readonly LocationId[] = ['roma', 'coyoacan', 'polanco'];

function locationFrom(value: string | null): LocationId {
  return LOCATION_IDS.find((id) => id === value) ?? 'roma';
}

export function QueueScreen() {
  const [params] = useSearchParams();
  const locationId = locationFrom(params.get('sucursal'));
  const orders = useOrdersAt(locationId);

  return (
    <div data-theme="barra">
      <RoutePlaceholder title="Barra">
        <p>Aquí va la cola de pedidos de tu sucursal en tres columnas.</p>
        <PlaceholderData query={orders} errorText="No pudimos cargar la cola. Revisa la conexión.">
          {(list) => {
            const columns = queueColumns(list);
            return (
              <p>
                {QUEUE_COLUMNS.map((s) => `${STATUS_LABEL[s]} ${columns[s].length}`).join(' · ')}
              </p>
            );
          }}
        </PlaceholderData>
      </RoutePlaceholder>
    </div>
  );
}
