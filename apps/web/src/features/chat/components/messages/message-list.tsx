'use client';

import { useMemo } from 'react';

import { useChatScroll } from '../../hooks/use-chat-scroll';
import type { ChatMessage } from '../../types/chat.types';

import { JumpToLatestButton } from '../buttons/jump-to-latest-button';
import { MessageItem } from './message-item';

interface MessageListProps {
	messages: ChatMessage[];
	isGenerating: boolean;
	isInteractionDisabled?: boolean;

	onEditMessage: (messageId: string, content: string) => void | Promise<void>;

	onRegenerateMessage: (messageId: string) => void | Promise<void>;
}

export function MessageList({
	messages,
	isGenerating,
	isInteractionDisabled = false,
	onEditMessage,
	onRegenerateMessage,
}: MessageListProps) {
	const latestUserMessageId = useMemo(() => {
		for (let index = messages.length - 1; index >= 0; index--) {
			const message = messages[index];

			if (message.role === 'user') {
				return message.id;
			}
		}

		return null;
	}, [messages]);

	const { scrollContainerRef, contentRef, showJumpToLatest, jumpToLatest } =
		useChatScroll({
			latestUserMessageId,
		});

	return (
		<div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
			<div
				ref={scrollContainerRef}
				role="region"
				aria-label="Conversation messages"
				tabIndex={0}
				className="
					min-h-0 min-w-0 flex-1
					overflow-x-hidden overflow-y-auto
					overscroll-contain scroll-auto
					focus-visible:outline-none
					focus-visible:ring-1
					focus-visible:ring-inset
					focus-visible:ring-ring
				"
			>
				<div ref={contentRef} className="min-w-0 pb-12 pt-4">
					{messages.map((message) => (
						<MessageItem
							key={message.id}
							message={message}
							isGenerating={isGenerating}
							isInteractionDisabled={isInteractionDisabled}
							onEditMessage={onEditMessage}
							onRegenerateMessage={onRegenerateMessage}
						/>
					))}
				</div>
			</div>

			{showJumpToLatest && (
				<div
					className="
						pointer-events-none
						absolute inset-x-0 bottom-4 z-10
						flex justify-center px-4
					"
				>
					<JumpToLatestButton onClick={jumpToLatest} />
				</div>
			)}
		</div>
	);
}
