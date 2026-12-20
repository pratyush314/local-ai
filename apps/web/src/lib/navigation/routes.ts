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

		conversation: (projectId: string, conversationId: string) =>
			`/projects/${encodeURIComponent(projectId)}/chat/${encodeURIComponent(conversationId)}`,
	},
} as const;
