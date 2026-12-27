import { z } from 'zod';

import {
	createWorkspaceDirectorySchema,
	updateWorkspaceDirectorySchema,
	workspaceDirectorySchema,
	workspaceDirectoryAvailabilitySchema,
	workspaceScanResultSchema,
	workspaceContentIndexResultSchema,
	type CreateWorkspaceDirectoryInput,
	type UpdateWorkspaceDirectoryInput,
} from '@local-ai/contracts/workspace';

import { apiClient } from '@/lib/api/apiClient';

const workspaceDirectoriesSchema = z.array(workspaceDirectorySchema);

const emptyResponseSchema = z.union([z.null(), z.literal('')]);

export function createWorkspaceDirectory(
	projectId: string,
	input: CreateWorkspaceDirectoryInput,
) {
	return apiClient({
		path: `/projects/${projectId}/workspace-directories`,
		method: 'POST',
		body: input,
		bodySchema: createWorkspaceDirectorySchema,
		responseSchema: workspaceDirectorySchema,
	});
}

export function getWorkspaceDirectories(
	projectId: string,
	signal?: AbortSignal,
) {
	return apiClient({
		path: `/projects/${projectId}/workspace-directories`,
		method: 'GET',
		responseSchema: workspaceDirectoriesSchema,
		signal,
	});
}

export function updateWorkspaceDirectory(
	directoryId: string,
	input: UpdateWorkspaceDirectoryInput,
) {
	return apiClient({
		path: `/workspace-directories/${directoryId}`,
		method: 'PATCH',
		body: input,
		bodySchema: updateWorkspaceDirectorySchema,
		responseSchema: workspaceDirectorySchema,
	});
}

export async function removeWorkspaceDirectory(
	directoryId: string,
): Promise<void> {
	await apiClient({
		path: `/workspace-directories/${directoryId}`,
		method: 'DELETE',
		responseSchema: emptyResponseSchema,
	});
}

export function getWorkspaceDirectoryAvailability(
	directoryId: string,
	signal?: AbortSignal,
) {
	return apiClient({
		path: `/workspace-directories/${directoryId}/availability`,
		method: 'GET',
		responseSchema: workspaceDirectoryAvailabilitySchema,
		signal,
	});
}

export function scanWorkspaceDirectory(directoryId: string) {
	return apiClient({
		path: `/workspace-directories/${directoryId}/scan`,
		method: 'POST',
		responseSchema: workspaceScanResultSchema,
	});
}

export function indexWorkspaceDirectory(directoryId: string) {
	return apiClient({
		path: `/workspace-directories/${directoryId}/index`,
		method: 'POST',
		responseSchema: workspaceContentIndexResultSchema,
	});
}
