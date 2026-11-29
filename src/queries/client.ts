import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../lib/api';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000,
        refetchOnWindowFocus: false,
        // A missing resource won't appear by retrying; anything else gets one more try.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status === 404) && failureCount < 1,
      },
      mutations: { retry: 0 },
    },
  });
}
