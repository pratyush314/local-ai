function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

export async function selectWorkspaceFolder(): Promise<string | null> {
	const response = await fetch('/api/companion/select-folder', {
		method: 'POST',
		cache: 'no-store',
	});

	const result: unknown = await response.json().catch(() => null);

	if (!response.ok) {
		const message =
			isRecord(result) && typeof result.message === 'string'
				? result.message
				: 'Unable to open the folder picker.';

		throw new Error(message);
	}

	if (!isRecord(result)) {
		throw new Error('Invalid response from the folder picker.');
	}

	if (result.path === null) {
		return null;
	}

	if (typeof result.path !== 'string' || !result.path.trim()) {
		throw new Error('The folder picker returned an invalid path.');
	}

	return result.path;
}
