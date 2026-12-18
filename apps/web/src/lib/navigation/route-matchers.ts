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
