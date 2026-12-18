export const routes = {
	home: '/',

	chat: {
		root: '/chat',

		conversation: (conversationId: string) =>
			`/chat/${encodeURIComponent(conversationId)}`,
	},

	projects: {
		root: '/projects',

		detail: (projectId: string) => `/projects/${encodeURIComponent(projectId)}`,

		conversation: (projectId: string, conversationId: string) => {
			const params = new URLSearchParams({
				conversationId,
			});

			return `/projects/${encodeURIComponent(projectId)}?${params.toString()}`;
		},
	},
} as const;
