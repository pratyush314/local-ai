import { notFound, redirect } from 'next/navigation';

import { ProjectWorkspace } from '@/features/projects/components/workspace/project-workspace';
import { routes } from '@/lib/navigation/routes';

interface ProjectWorkspacePageProps {
	params: Promise<{
		projectId: string;
		workspacePath?: string[];
	}>;

	searchParams: Promise<{
		conversationId?: string | string[];
	}>;
}

export default async function ProjectWorkspacePage({
	params,
	searchParams,
}: ProjectWorkspacePageProps) {
	const { projectId, workspacePath } = await params;

	const segments = workspacePath ?? [];

	const isProjectRoot = segments.length === 0;

	const isConversationRoute =
		segments.length === 2 && segments[0] === 'chat' && Boolean(segments[1]);

	if (!isProjectRoot && !isConversationRoute) {
		notFound();
	}

	if (isProjectRoot) {
		const { conversationId } = await searchParams;

		if (typeof conversationId === 'string' && conversationId.length > 0) {
			redirect(routes.projects.conversation(projectId, conversationId));
		}
	}

	return <ProjectWorkspace key={projectId} projectId={projectId} />;
}
