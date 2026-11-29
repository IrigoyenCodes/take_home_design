import { queryOptions, useQuery } from '@tanstack/react-query';
import type { Extra, Location } from '../domain/types';
import { api } from '../lib/api';
import { keys } from './keys';

// Branches and extras barely change during a session: fetched once.

export const locationsQueryOptions = queryOptions({
  queryKey: keys.locations,
  queryFn: () => api.get<Location[]>('/locations'),
  staleTime: Infinity,
});

export const extrasQueryOptions = queryOptions({
  queryKey: keys.extras,
  queryFn: () => api.get<Extra[]>('/extras'),
  staleTime: Infinity,
});

export const useLocations = () => useQuery(locationsQueryOptions);
export const useExtras = () => useQuery(extrasQueryOptions);
