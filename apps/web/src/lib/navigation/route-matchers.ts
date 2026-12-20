import { routes } from './routes';

export function isChatRoute(pathname: string): boolean {
	return (
		pathname === routes.chat.root || pathname.startsWith(`${routes.chat.root}/`)
	);
}

export function isProjectsRoute(pathname: string): boolean {
	return (
		pathname === routes.projects.root ||
		pathname.startsWith(`${routes.projects.root}/`)
	);
}

export function getActiveProjectId(pathname: string): string | null {
	if (!isProjectsRoute(pathname)) {
		return null;
	}

	const segments = pathname.split('/').filter(Boolean);

	const projectId = segments[1];

	if (!projectId) {
		return null;
	}

	try {
		return decodeURIComponent(projectId);
	} catch {
		return null;
	}
}

export function getActiveConversationId(pathname: string): string | null {
	if (!isChatRoute(pathname)) {
		return null;
	}

	const segments = pathname.split('/').filter(Boolean);

	if (segments.length !== 2) {
		return null;
	}

	try {
		return decodeURIComponent(segments[1]);
	} catch {
		return null;
	}
}

export function getActiveProjectConversationId(
	pathname: string,
): string | null {
	if (!isProjectsRoute(pathname)) {
		return null;
	}

	const segments = pathname.split('/').filter(Boolean);

	if (segments.length !== 4 || segments[2] !== 'chat') {
		return null;
	}

	try {
		return decodeURIComponent(segments[3]);
	} catch {
		return null;
	}
}
