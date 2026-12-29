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

		if (!textarea || textarea.getBoundingClientRect().width <= 0) {
			return;
		}

		const previousScrollTop = textarea.scrollTop;

		const styles = window.getComputedStyle(textarea);

		const borderHeight =
			(parseFloat(styles.borderTopWidth) || 0) +
			(parseFloat(styles.borderBottomWidth) || 0);

		const paddingHeight =
			(parseFloat(styles.paddingTop) || 0) +
			(parseFloat(styles.paddingBottom) || 0);

		const isBorderBox = styles.boxSizing === 'border-box';

		const minHeight = parseFloat(styles.minHeight) || 0;

		const effectiveMaxHeight = Math.max(minHeight, maxHeight);

		// Reset height before measuring the natural
		// content height, including after text deletion.
		textarea.style.height = '0px';
		textarea.style.overflowY = 'hidden';

		const requiredHeight = isBorderBox
			? textarea.scrollHeight + borderHeight
			: textarea.scrollHeight - paddingHeight;

		const nextHeight = Math.max(
			minHeight,
			Math.min(requiredHeight, effectiveMaxHeight),
		);

		textarea.style.height = `${Math.ceil(nextHeight)}px`;

		// Check actual overflow after applying the height.
		const hasOverflow = textarea.scrollHeight > textarea.clientHeight + 1;

		textarea.style.overflowY = hasOverflow ? 'auto' : 'hidden';

		if (hasOverflow) {
			textarea.scrollTop = previousScrollTop;
		}
	}, [ref, maxHeight]);

	// Resize before paint whenever the draft or
	// available maximum height changes.
	useLayoutEffect(() => {
		resize();
	}, [value, resize]);

	// Observe width changes independently of draft changes.
	useLayoutEffect(() => {
		const textarea = ref.current;

		if (!textarea) {
			return;
		}

		let previousWidth = textarea.getBoundingClientRect().width;

		let frameId: number | null = null;
		let disposed = false;

		const scheduleResize = () => {
			if (disposed || frameId !== null) {
				return;
			}

			frameId = window.requestAnimationFrame(() => {
				frameId = null;

				if (!disposed) {
					resize();
				}
			});
		};

		const handleWidthChange = () => {
			const currentWidth = textarea.getBoundingClientRect().width;

			if (Math.abs(currentWidth - previousWidth) < 0.5) {
				return;
			}

			previousWidth = currentWidth;

			scheduleResize();
		};

		const observer =
			typeof ResizeObserver !== 'undefined'
				? new ResizeObserver(handleWidthChange)
				: null;

		observer?.observe(textarea);

		// Also handle viewport-driven typography changes,
		// even when the textarea width remains unchanged.
		window.addEventListener('resize', scheduleResize);

		const fonts = document.fonts;

		// Font metrics may change after the initial render.
		void fonts?.ready.then(scheduleResize);

		fonts?.addEventListener('loadingdone', scheduleResize);

		return () => {
			disposed = true;

			observer?.disconnect();

			window.removeEventListener('resize', scheduleResize);

			fonts?.removeEventListener('loadingdone', scheduleResize);

			if (frameId !== null) {
				window.cancelAnimationFrame(frameId);
			}
		};
	}, [ref, resize]);
}
