'use client';

import { useCallback, useEffect } from 'react';

import { useInvalidateConversations } from '@/features/conversations/hooks/use-invalidate-conversations';

import { useChat } from '../../hooks/use-chat';
import { useChatRouting } from '../../hooks/use-chat-routing';

import { ChatContent } from './chat-content';
import { ChatHeader } from './chat-header';

export function ChatPage() {
	const { conversationId, handleConversationChange } = useChatRouting();

	const invalidateConversations = useInvalidateConversations({
		type: 'global',
	});

	const handleConversationUpdated = useCallback(() => {
		void invalidateConversations();
	}, [invalidateConversations]);

	const handleConversationCreated = useCallback(
		(conversationId: string) => {
			handleConversationChange(conversationId);

			void invalidateConversations();
		},
		[handleConversationChange, invalidateConversations],
	);

	const {
		messages,
		title,
		isGenerating,
		isLoadingConversation,
		loadError,
		clearLoadError,
		sendMessage,
		stopGeneration,
		editMessage,
		regenerateMessage,
		isConversationReady,
		messageListVersion,
		submissionVersion,
	} = useChat({
		conversationId,

		onConversationChange: handleConversationCreated,

		onConversationUpdated: handleConversationUpdated,
	});

	useEffect(() => {
		const pageTitle = title.trim() || 'New conversation';

		document.title = `${pageTitle} | Local AI`;
	}, [title]);

	return (
		<div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-background">
			<ChatHeader title={title} />

			<ChatContent
				draftIdentity={{
					projectId: null,
					conversationId,
				}}
				conversationId={conversationId}
				messageListVersion={messageListVersion}
				submissionVersion={submissionVersion}
				variant="global"
				messages={messages}
				isGenerating={isGenerating}
				isLoadingConversation={isLoadingConversation}
				isInteractionDisabled={!isConversationReady}
				loadError={loadError}
				clearLoadError={clearLoadError}
				sendMessage={sendMessage}
				stopGeneration={stopGeneration}
				editMessage={editMessage}
				regenerateMessage={regenerateMessage}
			/>
		</div>
	);
}
