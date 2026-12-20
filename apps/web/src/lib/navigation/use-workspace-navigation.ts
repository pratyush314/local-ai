'use client';

import { usePathname } from 'next/navigation';

import {
	getActiveConversationId,
	getActiveProjectId,
	getActiveProjectConversationId,
	isChatRoute,
	isProjectsRoute,
} from './route-matchers';

export function useWorkspaceNavigation() {
	const pathname = usePathname();

	return {
		pathname,

		isChatPage: isChatRoute(pathname),

		isProjectsPage: isProjectsRoute(pathname),

		activeConversationId: getActiveConversationId(pathname),

		activeProjectId: getActiveProjectId(pathname),

		activeProjectConversationId: getActiveProjectConversationId(pathname),
	};
}
