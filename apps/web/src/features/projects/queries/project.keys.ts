export const projectKeys = {
	all: ['projects'] as const,

	lists: () => [...projectKeys.all, 'lists'] as const,

	list: () => [...projectKeys.lists(), 'all'] as const,

	details: () => [...projectKeys.all, 'details'] as const,

	detail: (projectId: string) => [...projectKeys.details(), projectId] as const,
};
