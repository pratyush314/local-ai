'use client';

import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type RefObject,
} from 'react';

import {
	getConversation,
	getConversationMessages,
} from '@/features/conversations/lib/conversation-api';

import { belongsToScope } from '@/features/conversations/lib/conversation-scope';

import type { ChatState } from '../types/chat.types';

interface UseChatConversationOptions {
	conversationId: string | null;

	projectId: string | null;

	skipNextLoadRef: RefObject<string | null>;

	setConversationData: (
		conversationId: string,
		title: string,
		messages: ChatState['messages'],
	) => void;

	reset: () => void;

	abortGeneration: () => void;
}

interface ConversationLoadError {
	conversationId: string;

	message: string;
}

interface ConversationIdentity {
	conversationId: string | null;

	projectId: string | null;
}

export function useChatConversation({
	conversationId,
	projectId,
	skipNextLoadRef,
	setConversationData,
	reset,
	abortGeneration,
}: UseChatConversationOptions) {
	const [loadError, setLoadError] = useState<ConversationLoadError | null>(
		null,
	);

	const [isLoadingConversation, setIsLoadingConversation] = useState(false);

	const [loadedIdentity, setLoadedIdentity] =
		useState<ConversationIdentity | null>(null);

	const loadedIdentityRef = useRef<ConversationIdentity | null>(null);

	const markLoaded = useCallback((identity: ConversationIdentity | null) => {
		loadedIdentityRef.current = identity;

		setLoadedIdentity(identity);
	}, []);

	useEffect(() => {
		const identity: ConversationIdentity = {
			conversationId,
			projectId,
		};

		const previousIdentity = loadedIdentityRef.current;

		if (
			conversationId &&
			skipNextLoadRef.current === conversationId &&
			previousIdentity?.projectId === projectId
		) {
			skipNextLoadRef.current = null;

			markLoaded(identity);

			setLoadError(null);

			setIsLoadingConversation(false);

			return;
		}

		if (
			previousIdentity &&
			previousIdentity.conversationId === conversationId &&
			previousIdentity.projectId === projectId
		) {
			return;
		}

		skipNextLoadRef.current = null;

		abortGeneration();

		markLoaded(null);

		reset();

		setLoadError(null);

		if (!conversationId) {
			// eslint-disable-next-line react-hooks/set-state-in-effect
			markLoaded(identity);

			setIsLoadingConversation(false);

			return;
		}

		let cancelled = false;

		setIsLoadingConversation(true);

		async function loadConversation(id: string) {
			try {
				const conversation = await getConversation(id);

				if (cancelled) {
					return;
				}

				const isValidScope = belongsToScope(
					conversation,
					projectId === null
						? { type: 'global' }
						: { type: 'project', projectId },
				);

				if (conversation.id !== id || !isValidScope) {
					throw new Error(
						'This conversation does not belong to the current workspace.',
					);
				}

				const messages = await getConversationMessages(id);

				if (cancelled) {
					return;
				}

				const chatMessages: ChatState['messages'] = messages.map((message) => ({
					id: message.id,
					role: message.role,
					content: message.content,
					status: message.status,
				}));

				setConversationData(conversation.id, conversation.title, chatMessages);

				markLoaded(identity);
			} catch (error) {
				if (cancelled) {
					return;
				}

				markLoaded(null);

				reset();

				setLoadError({
					conversationId: id,

					message:
						error instanceof Error
							? error.message
							: 'Failed to load conversation.',
				});
			} finally {
				if (!cancelled) {
					setIsLoadingConversation(false);
				}
			}
		}

		void loadConversation(conversationId);

		return () => {
			cancelled = true;
		};
	}, [
		conversationId,
		projectId,
		skipNextLoadRef,
		setConversationData,
		reset,
		abortGeneration,
		markLoaded,
	]);

	const isConversationReady =
		loadedIdentity !== null &&
		loadedIdentity.conversationId === conversationId &&
		loadedIdentity.projectId === projectId &&
		!isLoadingConversation;

	const clearLoadError = useCallback(() => {
		setLoadError(null);
	}, []);

	return {
		isLoadingConversation,

		isConversationReady,

		loadError,

		clearLoadError,
	};
}
