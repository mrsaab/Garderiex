import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../../../../backend/src/router';
import { browser } from '$app/environment';

export const trpc = createTRPCProxyClient<AppRouter>({
	links: [
		httpBatchLink({
			url: 'http://localhost:3001/trpc',
			headers: () => {
				if (!browser) return {};
				const token = localStorage.getItem('accessToken');
				return token ? { authorization: `Bearer ${token}` } : {};
			},
		}),
	],
});

