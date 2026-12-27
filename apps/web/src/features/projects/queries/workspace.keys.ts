export const workspaceKeys = {
	all: ['workspace'] as const,

	directories: () => [...workspaceKeys.all, 'directories'] as const,

	byProject: (projectId: string) =>
		[...workspaceKeys.directories(), projectId] as const,

	availability: (projectId: string) =>
		[...workspaceKeys.byProject(projectId), 'availability'] as const,

	directoryAvailability: (projectId: string, directoryId: string) =>
		[...workspaceKeys.availability(projectId), directoryId] as const,
};
