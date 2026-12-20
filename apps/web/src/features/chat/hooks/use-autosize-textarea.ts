'use client';

import { useLayoutEffect, type RefObject } from 'react';

interface UseAutosizeTextareaOptions {
	ref: RefObject<HTMLTextAreaElement | null>;
	value: string;
	maxHeight?: number;
}

export function useAutosizeTextarea({
	ref,
	value,
	maxHeight = 200,
}: UseAutosizeTextareaOptions) {
	useLayoutEffect(() => {
		const textarea = ref.current;

		if (!textarea) {
			return;
		}

		textarea.style.height = 'auto';

		const nextHeight = Math.min(textarea.scrollHeight, maxHeight);

		textarea.style.height = `${nextHeight}px`;

		textarea.style.overflowY =
			textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
	}, [ref, value, maxHeight]);
}
