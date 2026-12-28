'use client';

import { useCallback, useLayoutEffect, type RefObject } from 'react';

interface UseAutosizeTextareaOptions {
	ref: RefObject<HTMLTextAreaElement | null>;
	value: string;
	maxHeight: number;
}

export function useAutosizeTextarea({
	ref,
	value,
	maxHeight,
}: UseAutosizeTextareaOptions) {
	const resize = useCallback(() => {
		const textarea = ref.current;

		if (!textarea) {
			return;
		}

		textarea.style.height = 'auto';
		textarea.style.overflowY = 'hidden';

		const styles = window.getComputedStyle(textarea);

		const borderHeight =
			(parseFloat(styles.borderTopWidth) || 0) +
			(parseFloat(styles.borderBottomWidth) || 0);

		const requiredHeight = textarea.scrollHeight + borderHeight;

		const nextHeight = Math.min(requiredHeight, maxHeight);

		textarea.style.height = `${nextHeight}px`;

		textarea.style.overflowY = requiredHeight > maxHeight ? 'auto' : 'hidden';
	}, [ref, maxHeight]);

	useLayoutEffect(() => {
		resize();
	}, [value, resize]);

	useLayoutEffect(() => {
		const textarea = ref.current;

		if (!textarea) {
			return;
		}

		let previousWidth = textarea.getBoundingClientRect().width;

		let frameId: number | null = null;

		const observer = new ResizeObserver(() => {
			const currentWidth = textarea.getBoundingClientRect().width;

			if (Math.abs(currentWidth - previousWidth) < 0.5) {
				return;
			}

			previousWidth = currentWidth;

			if (frameId !== null) {
				cancelAnimationFrame(frameId);
			}

			frameId = requestAnimationFrame(() => {
				frameId = null;

				resize();
			});
		});

		observer.observe(textarea);

		return () => {
			observer.disconnect();

			if (frameId !== null) {
				cancelAnimationFrame(frameId);
			}
		};
	}, [ref, resize]);
}
