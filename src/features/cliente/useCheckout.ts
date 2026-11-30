import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { newlySoldOut, resolveCart } from '../../domain/cart';
import type { CartLine, ExtrasById, LocationId, MenuById, MenuItem } from '../../domain/types';
import { CartBlockedError, useCreateOrder } from '../../queries/orders';
import { useProfile } from '../../stores/profile';
import { announce } from '../../ui/announce';
import { clearToasts } from '../../ui/toast';

interface CheckoutOptions {
  lines: CartLine[];
  locationId: LocationId;
  menuById: MenuById;
  extrasById: ExtrasById;
  /** Runs after the POST succeeds, before going to tracking (e.g. clear the cart). */
  onOrdered?: () => void;
}

/**
 * Everything between "Pedir" and the tracking screen: the summary (with what can't be
 * ordered), the name, the POST and its errors. Shared by the cart and by favorites.
 */
export function useCheckout({
  lines,
  locationId,
  menuById,
  extrasById,
  onOrdered,
}: CheckoutOptions) {
  const navigate = useNavigate();
  const savedName = useProfile((state) => state.name);
  const saveName = useProfile((state) => state.setName);
  const recordOrder = useProfile((state) => state.recordOrder);
  const create = useCreateOrder();
  const [name, setName] = useState(savedName);
  const [nameError, setNameError] = useState<string | undefined>();

  const summary = useMemo(
    () => resolveCart(lines, menuById, extrasById, locationId),
    [lines, menuById, extrasById, locationId],
  );

  const blockedReason =
    summary.issues.length > 0
      ? 'Quita o cambia lo que se acabó para poder pedir.'
      : lines.length === 0
        ? 'Tu pedido está vacío.'
        : undefined;

  const submitError =
    create.error instanceof CartBlockedError
      ? 'Algo se acabó justo antes de enviar. Revisa tu pedido.'
      : create.error
        ? 'Tu pedido no se envió. Tu carrito sigue aquí: inténtalo otra vez.'
        : undefined;

  const submit = () => {
    const customer = name.trim();
    if (!customer) {
      setNameError('Escribe tu nombre: así te llamamos en barra.');
      return;
    }
    setNameError(undefined);
    if (blockedReason || create.isPending) return;
    saveName(customer);
    create.mutate(
      { customer, locationId, lines },
      {
        onSuccess: (order) => {
          // "Quitaste X · Deshacer" means nothing once the order is sent.
          clearToasts();
          recordOrder(order.id, lines);
          onOrdered?.();
          navigate(`/pedido/${order.id}`);
        },
      },
    );
  };

  return {
    summary,
    name,
    setName: (value: string) => {
      setName(value);
      if (nameError && value.trim()) setNameError(undefined);
    },
    nameError,
    blockedReason,
    submitError,
    submitting: create.isPending,
    submit,
  };
}

/**
 * Announces "Se acabó el Açaí bowl con proteína" when something in the cart runs out while
 * the customer is looking. The line itself is marked by resolveCart.
 */
export function useSoldOutWatcher(
  menu: MenuItem[] | undefined,
  locationId: LocationId,
  lines: readonly CartLine[],
) {
  const previous = useRef<MenuItem[] | undefined>(undefined);
  useEffect(() => {
    const before = previous.current;
    previous.current = menu;
    if (!before || !menu) return;
    const inCart = new Set(lines.map((l) => l.menuId));
    const gone = newlySoldOut(before, menu, locationId).filter((item) => inCart.has(item.id));
    if (gone.length > 0) {
      announce(`Se acabó: ${gone.map((item) => item.name).join(', ')}. Revisa tu pedido.`);
    }
  }, [menu, locationId, lines]);
}
