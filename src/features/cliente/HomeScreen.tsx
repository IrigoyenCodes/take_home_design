import { PlaceholderData } from '../../app/PlaceholderData';
import { RoutePlaceholder } from '../../app/RoutePlaceholder';
import { useMenu } from '../../queries/menu';

export function HomeScreen() {
  const menu = useMenu();

  return (
    <RoutePlaceholder title="Inicio">
      <p>
        Aquí van tu cuenta y tus pedidos favoritos. Pides uno en 2 toques o te vas directo al menú.
      </p>
      <PlaceholderData query={menu} errorText="No pudimos cargar el menú. Revisa tu conexión.">
        {(items) => <p>{items.length} productos en el menú.</p>}
      </PlaceholderData>
    </RoutePlaceholder>
  );
}
