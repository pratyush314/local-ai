import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/lib/api/apiError';

export function makeQueryClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 30_000,
				gcTime: 5 * 60_000,

				refetchOnWindowFocus: false,
				refetchOnReconnect: true,

				retry: (failureCount, error) => {
					if (
						error instanceof ApiError &&
						error.status >= 400 &&
						error.status < 500
					) {
						return false;
					}

					return failureCount < 1;
				},
			},

			mutations: {
				retry: false,
			},
		},
	});
}
