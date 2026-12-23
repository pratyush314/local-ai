'use client';

import { usePathname } from 'next/navigation';

import {
	getActiveConversationId,
	getActiveProjectId,
	getActiveProjectConversationId,
	isChatRoute,
	isProjectsRoute,
	isProjectWorkspaceRoute,
} from './route-matchers';

export function useWorkspaceNavigation() {
	const pathname = usePathname();

	const isChatPage = isChatRoute(pathname);

	const isProjectsPage = isProjectsRoute(pathname);

	const isProjectWorkspacePage = isProjectWorkspaceRoute(pathname);

	const isFullHeightPage = isChatPage || isProjectWorkspacePage;

	return {
		pathname,

		isChatPage,

		isProjectsPage,

		isProjectWorkspacePage,

		isFullHeightPage,

		activeConversationId: getActiveConversationId(pathname),

		activeProjectId: getActiveProjectId(pathname),

		activeProjectConversationId: getActiveProjectConversationId(pathname),
	};
}
