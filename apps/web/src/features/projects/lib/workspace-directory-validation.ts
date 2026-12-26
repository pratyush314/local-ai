import { createWorkspaceDirectorySchema } from '@local-ai/contracts/workspace';

export const WORKSPACE_DIRECTORY_NAME_MAX_LENGTH = 120;

export function getWorkspaceDirectoryName(path: string): string {
	const segments = path.split(/[\\/]/).filter(Boolean);

	const name = segments.at(-1)?.trim() || 'Workspace';

	return name.slice(0, WORKSPACE_DIRECTORY_NAME_MAX_LENGTH);
}

export function validateWorkspaceDirectory(
	name: string,
	path: string,
): string | null {
	const result = createWorkspaceDirectorySchema.safeParse({
		name,
		path,
	});

	if (result.success) {
		return null;
	}

	return result.error.issues[0]?.message ?? 'Invalid workspace directory.';
}

function normalizeDirectoryPath(path: string): string {
	const normalized = path.trim();

	const isWindowsPath =
		/^[a-zA-Z]:[\\/]/.test(normalized) || normalized.startsWith('\\\\');

	if (isWindowsPath) {
		return normalized.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
	}

	return normalized.replace(/\/+$/, '') || '/';
}

export function isSameWorkspaceDirectoryPath(
	first: string,
	second: string,
): boolean {
	return normalizeDirectoryPath(first) === normalizeDirectoryPath(second);
}
