import type { Conversation } from '../types/conversation.types';

import { ConversationItem } from './conversation-item';

interface ConversationGroupProps {
	title: string;

	conversations: Conversation[];

	activeConversationId: string | null;

	variant?: 'sidebar' | 'project';

	navigationMode?: 'link' | 'button';

	disabled?: boolean;

	showTimestamp?: boolean;

	getConversationHref?: (conversationId: string) => string;

	onSelect?: (id: string) => void;

	handleDeleteConversation: (conversationId: string) => Promise<void>;
}

export function ConversationGroup({
	title,
	conversations,
	activeConversationId,
	variant = 'sidebar',
	navigationMode = 'link',
	disabled = false,
	showTimestamp = false,
	getConversationHref,
	onSelect,
	handleDeleteConversation,
}: ConversationGroupProps) {
	return (
		<section className="mb-4 last:mb-0">
			<h4 className="mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">
				{title}
			</h4>

			<div className="space-y-0.5">
				{conversations.map((conversation) => (
					<ConversationItem
						key={conversation.id}
						conversation={conversation}
						active={activeConversationId === conversation.id}
						variant={variant}
						navigationMode={navigationMode}
						disabled={disabled}
						showTimestamp={showTimestamp}
						href={getConversationHref?.(conversation.id)}
						onClick={() => onSelect?.(conversation.id)}
						onDelete={() => handleDeleteConversation(conversation.id)}
					/>
				))}
			</div>
		</section>
	);
}
