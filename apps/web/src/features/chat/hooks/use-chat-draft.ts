'use client';

import { useCallback, useSyncExternalStore } from 'react';

import {
	clearChatDraft,
	getChatDraft,
	setChatDraft,
	subscribeToChatDraft,
} from '../stores/chat-draft.store';

import type {
	ChatDraftIdentity,
	ChatDraftListener,
} from '../types/chat-draft.types';

function getServerSnapshot(): string {
	return '';
}

export function useChatDraft({ projectId, conversationId }: ChatDraftIdentity) {
	const subscribe = useCallback(
		(listener: ChatDraftListener) =>
			subscribeToChatDraft(
				{
					projectId,
					conversationId,
				},
				listener,
			),
		[projectId, conversationId],
	);

	const getSnapshot = useCallback(
		() =>
			getChatDraft({
				projectId,
				conversationId,
			}),
		[projectId, conversationId],
	);

	const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

	const setValue = useCallback(
		(nextValue: string) => {
			setChatDraft(
				{
					projectId,
					conversationId,
				},
				nextValue,
			);
		},
		[projectId, conversationId],
	);

	const clear = useCallback(() => {
		clearChatDraft({
			projectId,
			conversationId,
		});
	}, [projectId, conversationId]);

	return {
		value,
		setValue,
		clear,
	};
}
