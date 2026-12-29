'use client';

import { useCallback, useEffect, useRef } from 'react';

import {
	processChatStream,
	type ChatStreamProcessorHandlers,
} from '../lib/chat-stream';

import type { StartChatStreamOptions } from '../types/chat-stream.types';

interface UseChatStreamOptions {
	handlers: ChatStreamProcessorHandlers;
}

interface ActiveChatRun {
	id: number;

	controller: AbortController;
}

export function useChatStream({ handlers }: UseChatStreamOptions) {
	const activeRunRef = useRef<ActiveChatRun | null>(null);

	const runIdRef = useRef(0);

	const isGenerationLocked = useCallback(() => {
		return activeRunRef.current !== null;
	}, []);

	const invalidateActiveRun = useCallback(() => {
		const activeRun = activeRunRef.current;

		runIdRef.current += 1;

		activeRunRef.current = null;

		activeRun?.controller.abort();
	}, []);

	const startStream = useCallback(
		({
			createStream,
			activeConversationId,
			prepare,
		}: StartChatStreamOptions): boolean => {
			if (activeRunRef.current !== null) {
				return false;
			}

			const controller = new AbortController();

			const runId = ++runIdRef.current;

			activeRunRef.current = {
				id: runId,
				controller,
			};

			let streamConversationId = activeConversationId;

			const ownsRun = () =>
				activeRunRef.current?.id === runId && runIdRef.current === runId;

			const releaseRun = () => {
				if (!ownsRun()) {
					return;
				}

				activeRunRef.current = null;

				handlers.setGenerating(false);
			};

			try {
				const stream = createStream(controller.signal);

				const preparation = prepare?.();

				const pendingUserMessageId = preparation?.pendingUserMessageId;

				handlers.setLoadError(null);

				handlers.setGenerating(true);

				const executeStream = async () => {
					try {
						await processChatStream({
							stream,
							controller,
							runId,
							activeConversationId,

							currentRunId: () => runIdRef.current,

							pendingUserMessageId,

							handlers: {
								...handlers,

								setConversation: (conversationId) => {
									streamConversationId = conversationId;

									handlers.setConversation(conversationId);
								},
							},
						});
					} catch (error) {
						if (controller.signal.aborted || !ownsRun()) {
							return;
						}

						handlers.failStreamingMessages();

						handlers.setLoadError({
							conversationId: streamConversationId,

							message:
								error instanceof Error
									? error.message
									: 'An unexpected streaming error occurred.',
						});
					} finally {
						releaseRun();
					}
				};

				void executeStream();

				return true;
			} catch {
				controller.abort();

				releaseRun();

				return false;
			}
		},
		[handlers],
	);

	const stopGeneration = useCallback(() => {
		if (!activeRunRef.current) {
			return;
		}

		invalidateActiveRun();

		handlers.cancelStreamingMessages();

		handlers.setGenerating(false);
	}, [invalidateActiveRun, handlers]);

	const abortGeneration = useCallback(() => {
		invalidateActiveRun();
	}, [invalidateActiveRun]);

	useEffect(() => {
		return () => {
			invalidateActiveRun();
		};
	}, [invalidateActiveRun]);

	return {
		startStream,

		stopGeneration,

		abortGeneration,

		isGenerationLocked,
	};
}
