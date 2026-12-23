export const PROJECT_NAME_MAX_LENGTH = 120;

export function normalizeProjectName(name: string): string {
	return name.trim();
}

export function validateProjectName(name: string): string | null {
	const normalizedName = normalizeProjectName(name);

	if (!normalizedName) {
		return 'Project name is required.';
	}

	if (normalizedName.length > PROJECT_NAME_MAX_LENGTH) {
		return `Project name cannot exceed ${PROJECT_NAME_MAX_LENGTH} characters.`;
	}

	return null;
}
