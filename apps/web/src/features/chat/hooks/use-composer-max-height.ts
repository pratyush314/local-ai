'use client';

import { useLayoutEffect, useState } from 'react';

import { CHAT_LAYOUT } from '../constants/chat-layout';

function calculateMaxHeight(viewportHeight: number): number {
	if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) {
		return CHAT_LAYOUT.composerMaxHeight;
	}

	return Math.max(
		CHAT_LAYOUT.composerMinHeight,
		Math.min(
			CHAT_LAYOUT.composerMaxHeight,
			Math.floor(viewportHeight * CHAT_LAYOUT.composerViewportHeightRatio),
		),
	);
}

export function useComposerMaxHeight(): number {
	const [maxHeight, setMaxHeight] = useState<number>(
		CHAT_LAYOUT.composerMaxHeight,
	);

	useLayoutEffect(() => {
		let frameId: number | null = null;

		const visualViewport = window.visualViewport;

		const updateHeight = () => {
			const viewportHeight =
				visualViewport?.scale === 1
					? visualViewport.height
					: window.innerHeight;

			const nextHeight = calculateMaxHeight(viewportHeight);

			setMaxHeight((currentHeight) =>
				currentHeight === nextHeight ? currentHeight : nextHeight,
			);
		};

		const scheduleUpdate = () => {
			if (frameId !== null) {
				return;
			}

			frameId = window.requestAnimationFrame(() => {
				frameId = null;
				updateHeight();
			});
		};

		updateHeight();

		window.addEventListener('resize', scheduleUpdate);

		visualViewport?.addEventListener('resize', scheduleUpdate);

		return () => {
			window.removeEventListener('resize', scheduleUpdate);

			visualViewport?.removeEventListener('resize', scheduleUpdate);

			if (frameId !== null) {
				window.cancelAnimationFrame(frameId);
			}
		};
	}, []);

	return maxHeight;
}
