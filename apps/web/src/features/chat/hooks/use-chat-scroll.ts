'use client';

import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';

const BOTTOM_THRESHOLD = 80;

interface UseChatScrollOptions {
	latestUserMessageId: string | null;
}

export function useChatScroll({ latestUserMessageId }: UseChatScrollOptions) {
	const scrollContainerRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);

	const shouldFollowRef = useRef(true);
	const animationFrameRef = useRef<number | null>(null);

	const previousUserMessageIdRef = useRef(latestUserMessageId);

	const [showJumpToLatest, setShowJumpToLatest] = useState(false);

	const getDistanceFromBottom = useCallback(() => {
		const container = scrollContainerRef.current;

		if (!container) {
			return 0;
		}

		return Math.max(
			0,
			container.scrollHeight - container.scrollTop - container.clientHeight,
		);
	}, []);

	const scrollToBottom = useCallback(() => {
		const container = scrollContainerRef.current;

		if (!container) {
			return;
		}

		container.scrollTo({
			top: container.scrollHeight,
			behavior: 'instant',
		});
	}, []);

	const resumeFollowing = useCallback(() => {
		shouldFollowRef.current = true;
		scrollToBottom();
		setShowJumpToLatest(false);
	}, [scrollToBottom]);

	const handleScroll = useCallback(() => {
		const isNearBottom = getDistanceFromBottom() <= BOTTOM_THRESHOLD;

		shouldFollowRef.current = isNearBottom;

		setShowJumpToLatest(!isNearBottom);
	}, [getDistanceFromBottom]);

	const scheduleScroll = useCallback(() => {
		if (!shouldFollowRef.current || animationFrameRef.current !== null) {
			return;
		}

		animationFrameRef.current = window.requestAnimationFrame(() => {
			animationFrameRef.current = null;

			if (shouldFollowRef.current) {
				scrollToBottom();
			}
		});
	}, [scrollToBottom]);

	// Initialize the viewport before the browser paints.
	useLayoutEffect(() => {
		scrollToBottom();
	}, [scrollToBottom]);

	// A newly submitted user message resumes following.
	useLayoutEffect(() => {
		const previousId = previousUserMessageIdRef.current;

		previousUserMessageIdRef.current = latestUserMessageId;

		if (latestUserMessageId && latestUserMessageId !== previousId) {
			resumeFollowing();
		}
	}, [latestUserMessageId, resumeFollowing]);

	useEffect(() => {
		const container = scrollContainerRef.current;
		const content = contentRef.current;

		if (!container || !content) {
			return;
		}

		container.addEventListener('scroll', handleScroll, { passive: true });

		const observer = new ResizeObserver(() => {
			if (shouldFollowRef.current) {
				scheduleScroll();
			} else {
				setShowJumpToLatest(getDistanceFromBottom() > BOTTOM_THRESHOLD);
			}
		});

		observer.observe(content);
		observer.observe(container);

		return () => {
			container.removeEventListener('scroll', handleScroll);

			observer.disconnect();

			if (animationFrameRef.current !== null) {
				window.cancelAnimationFrame(animationFrameRef.current);

				animationFrameRef.current = null;
			}
		};
	}, [handleScroll, scheduleScroll, getDistanceFromBottom]);

	return {
		scrollContainerRef,
		contentRef,
		showJumpToLatest,
		jumpToLatest: resumeFollowing,
	};
}
