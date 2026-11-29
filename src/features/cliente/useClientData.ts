import { useMemo } from 'react';
import { indexExtras, indexMenu } from '../../domain/types';
import type { LocationId } from '../../domain/types';
import { useExtras, useLocations } from '../../queries/catalog';
import { useMenu } from '../../queries/menu';

/** Menu, extras and branches with their lookups, shared by every customer screen. */
export function useClientData(locationId: LocationId | null) {
  const menu = useMenu();
  const extras = useExtras();
  const locations = useLocations();
  const menuById = useMemo(() => indexMenu(menu.data ?? []), [menu.data]);
  const extrasById = useMemo(() => indexExtras(extras.data ?? []), [extras.data]);
  const location = locations.data?.find((l) => l.id === locationId);

  return { menu, extras, locations, menuById, extrasById, location };
}
