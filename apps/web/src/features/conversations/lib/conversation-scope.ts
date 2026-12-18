import type {
	Conversation,
	ConversationScope,
} from '../types/conversation.types';

export function belongsToScope(
	conversation: Conversation,
	scope: ConversationScope,
): boolean {
	if (scope.type === 'global') {
		return conversation.projectId === null;
	}

	return conversation.projectId === scope.projectId;
}
