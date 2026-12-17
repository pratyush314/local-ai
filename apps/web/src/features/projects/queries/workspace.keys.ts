export const workspaceKeys = {
	all: ['workspace'] as const,

	directories: () => [...workspaceKeys.all, 'directories'] as const,

	byProject: (projectId: string) =>
		[...workspaceKeys.directories(), projectId] as const,
};
