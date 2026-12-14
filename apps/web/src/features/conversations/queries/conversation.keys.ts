import type { ConversationScope } from '../types/conversation.types';

export const conversationKeys = {
	all: ['conversations'] as const,

	lists: () => [...conversationKeys.all, 'lists'] as const,

	global: () => [...conversationKeys.lists(), 'global'] as const,

	projects: () => [...conversationKeys.lists(), 'project'] as const,

	project: (projectId: string) =>
		[...conversationKeys.projects(), projectId] as const,

	list: (scope: ConversationScope) =>
		scope.type === 'project'
			? conversationKeys.project(scope.projectId)
			: conversationKeys.global(),

	details: () => [...conversationKeys.all, 'details'] as const,

	detail: (conversationId: string) =>
		[...conversationKeys.details(), conversationId] as const,

	messages: (conversationId: string) =>
		[...conversationKeys.detail(conversationId), 'messages'] as const,
};
