import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MutateOptions } from '@tanstack/react-query';
import { useCallback } from 'react';
import { withSoldOut } from '../domain/locations';
import type { LocationId, MenuItem } from '../domain/types';
import { api } from '../lib/api';
import { setSoldOutInMenu } from './cache';
import { keys, mutationKeys, POLL_MS } from './keys';

export const menuQueryOptions = queryOptions({
  queryKey: keys.menu,
  queryFn: () => api.get<MenuItem[]>('/menu'),
});

/** Menu every 10 s and when the tab regains focus, so "Se acabó" shows up while you browse. */
export function useMenu() {
  const qc = useQueryClient();
  return useQuery({
    ...menuQueryOptions,
    refetchOnWindowFocus: true,
    refetchInterval: () =>
      qc.isMutating({ mutationKey: mutationKeys.soldOut }) > 0 ? false : POLL_MS.menu,
  });
}

interface SoldOutVars {
  menuId: number;
  locationId: LocationId;
  soldOut: boolean;
}

interface SoldOutContext {
  menuId: number;
  locationId: LocationId;
  wasSoldOut: boolean;
}

/** Barra "86": optimistic, rolls back only that item at that branch. */
export function useSetSoldOut() {
  const qc = useQueryClient();
  const mutation = useMutation<MenuItem, Error, SoldOutVars, SoldOutContext>({
    mutationKey: mutationKeys.soldOut,
    mutationFn: ({ menuId, locationId, soldOut }) => {
      const item = qc.getQueryData<MenuItem[]>(keys.menu)?.find((m) => m.id === menuId);
      const soldOutAt = withSoldOut(item?.soldOutAt ?? [], locationId, soldOut);
      return api.patch<MenuItem>(`/menu/${menuId}`, { soldOutAt });
    },
    onMutate: async ({ menuId, locationId, soldOut }) => {
      await qc.cancelQueries({ queryKey: keys.menu });
      const item = qc.getQueryData<MenuItem[]>(keys.menu)?.find((m) => m.id === menuId);
      qc.setQueryData<MenuItem[]>(keys.menu, (menu) =>
        setSoldOutInMenu(menu, menuId, locationId, soldOut),
      );
      return { menuId, locationId, wasSoldOut: item?.soldOutAt.includes(locationId) ?? !soldOut };
    },
    onError: (_error, _vars, ctx) => {
      if (!ctx) return;
      qc.setQueryData<MenuItem[]>(keys.menu, (menu) =>
        setSoldOutInMenu(menu, ctx.menuId, ctx.locationId, ctx.wasSoldOut),
      );
    },
    onSettled: () => {
      // Only the last in-flight toggle refetches; earlier ones would flash stale data.
      if (qc.isMutating({ mutationKey: mutationKeys.soldOut }) === 1) {
        void qc.invalidateQueries({ queryKey: keys.menu });
      }
    },
  });

  const { mutate } = mutation;
  const setSoldOut = useCallback(
    (
      menuId: number,
      locationId: LocationId,
      soldOut: boolean,
      options?: MutateOptions<MenuItem, Error, SoldOutVars, SoldOutContext>,
    ) => mutate({ menuId, locationId, soldOut }, options),
    [mutate],
  );

  return { ...mutation, setSoldOut };
}
