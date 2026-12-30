'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { CHAT_LAYOUT } from '../constants/chat-layout';

const BOTTOM_THRESHOLD = CHAT_LAYOUT.scrollBottomThreshold;

const POSITION_TOLERANCE = 1;

interface UseChatScrollOptions {
	submissionVersion: number;
}

interface ScrollGeometry {
	scrollTop: number;
	scrollHeight: number;
	clientHeight: number;
	clientWidth: number;
}

function readGeometry(container: HTMLDivElement): ScrollGeometry {
	return {
		scrollTop: container.scrollTop,
		scrollHeight: container.scrollHeight,
		clientHeight: container.clientHeight,
		clientWidth: container.clientWidth,
	};
}

function getDistanceFromBottom(geometry: ScrollGeometry): number {
	return Math.max(
		0,
		geometry.scrollHeight - geometry.scrollTop - geometry.clientHeight,
	);
}

function hasGeometryChanged(
	previous: ScrollGeometry,
	current: ScrollGeometry,
): boolean {
	return (
		previous.scrollHeight !== current.scrollHeight ||
		previous.clientHeight !== current.clientHeight ||
		previous.clientWidth !== current.clientWidth
	);
}

export function useChatScroll({ submissionVersion }: UseChatScrollOptions) {
	const scrollContainerRef = useRef<HTMLDivElement>(null);

	const contentRef = useRef<HTMLDivElement>(null);

	const shouldFollowRef = useRef(true);

	const animationFrameRef = useRef<number | null>(null);

	const previousGeometryRef = useRef<ScrollGeometry | null>(null);

	const previousSubmissionVersionRef = useRef(submissionVersion);

	const [showJumpToLatest, setShowJumpToLatest] = useState(false);

	const cancelScheduledScroll = useCallback(() => {
		if (animationFrameRef.current === null) {
			return;
		}

		window.cancelAnimationFrame(animationFrameRef.current);

		animationFrameRef.current = null;
	}, []);

	const scrollToBottom = useCallback(() => {
		const container = scrollContainerRef.current;

		if (!container) {
			return;
		}

		const geometry = readGeometry(container);

		if (getDistanceFromBottom(geometry) > POSITION_TOLERANCE) {
			container.scrollTo({
				top: container.scrollHeight,
				behavior: 'instant',
			});
		}

		previousGeometryRef.current = readGeometry(container);

		setShowJumpToLatest(false);
	}, []);

	const resumeFollowing = useCallback(() => {
		shouldFollowRef.current = true;

		cancelScheduledScroll();

		scrollToBottom();
	}, [cancelScheduledScroll, scrollToBottom]);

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

	const pauseFollowing = useCallback(() => {
		shouldFollowRef.current = false;

		cancelScheduledScroll();

		const container = scrollContainerRef.current;

		if (container) {
			setShowJumpToLatest(
				getDistanceFromBottom(readGeometry(container)) > BOTTOM_THRESHOLD,
			);
		}
	}, [cancelScheduledScroll]);

	const handleScroll = useCallback(() => {
		const container = scrollContainerRef.current;

		if (!container) {
			return;
		}

		const current = readGeometry(container);

		const previous = previousGeometryRef.current;

		previousGeometryRef.current = current;

		const distance = getDistanceFromBottom(current);

		const isNearBottom = distance <= BOTTOM_THRESHOLD;

		// A geometry change is not necessarily
		// an intentional user scroll.
		if (previous && hasGeometryChanged(previous, current)) {
			if (shouldFollowRef.current) {
				scheduleScroll();
			} else {
				setShowJumpToLatest(!isNearBottom);
			}

			return;
		}

		if (
			previous &&
			Math.abs(current.scrollTop - previous.scrollTop) <= POSITION_TOLERANCE
		) {
			return;
		}

		if (isNearBottom) {
			shouldFollowRef.current = true;

			setShowJumpToLatest(false);

			return;
		}

		pauseFollowing();
	}, [pauseFollowing, scheduleScroll]);

	useLayoutEffect(() => {
		const container = scrollContainerRef.current;

		const content = contentRef.current;

		if (!container || !content) {
			return;
		}

		const handleGeometryChange = () => {
			const geometry = readGeometry(container);

			previousGeometryRef.current = geometry;

			if (shouldFollowRef.current) {
				scheduleScroll();

				return;
			}

			setShowJumpToLatest(getDistanceFromBottom(geometry) > BOTTOM_THRESHOLD);
		};

		const handleWheel = (event: WheelEvent) => {
			// Ctrl + wheel can represent browser zoom.
			if (event.ctrlKey || event.defaultPrevented) {
				return;
			}

			if (event.deltaY < 0 && container.scrollTop > POSITION_TOLERANCE) {
				pauseFollowing();
			}
		};

		const handleKeyDown = (event: KeyboardEvent) => {
			// Do not intercept keyboard interaction
			// inside message editors or other controls.
			if (
				event.target !== container ||
				event.defaultPrevented ||
				event.ctrlKey ||
				event.metaKey ||
				event.altKey
			) {
				return;
			}

			const isUpwardNavigation =
				event.key === 'ArrowUp' ||
				event.key === 'PageUp' ||
				event.key === 'Home' ||
				(event.key === ' ' && event.shiftKey);

			if (isUpwardNavigation) {
				pauseFollowing();
			}
		};

		let touchStartY: number | null = null;

		const handleTouchStart = (event: TouchEvent) => {
			touchStartY =
				event.touches.length === 1 ? event.touches[0].clientY : null;
		};

		const handleTouchMove = (event: TouchEvent) => {
			if (touchStartY === null || event.touches.length !== 1) {
				return;
			}

			const currentY = event.touches[0].clientY;

			// Moving a finger downward normally
			// scrolls toward earlier messages.
			if (
				currentY - touchStartY > 8 &&
				container.scrollTop > POSITION_TOLERANCE
			) {
				pauseFollowing();
			}
		};

		const handleTouchEnd = () => {
			touchStartY = null;
		};

		container.addEventListener('scroll', handleScroll, { passive: true });

		container.addEventListener('wheel', handleWheel, { passive: true });

		container.addEventListener('keydown', handleKeyDown);

		container.addEventListener('touchstart', handleTouchStart, {
			passive: true,
		});

		container.addEventListener('touchmove', handleTouchMove, { passive: true });

		container.addEventListener('touchend', handleTouchEnd);

		container.addEventListener('touchcancel', handleTouchEnd);

		const observer =
			typeof ResizeObserver !== 'undefined'
				? new ResizeObserver(handleGeometryChange)
				: null;

		observer?.observe(container);
		observer?.observe(content);

		window.addEventListener('resize', handleGeometryChange);

		// Initialize before the first paint.
		scrollToBottom();

		return () => {
			observer?.disconnect();

			container.removeEventListener('scroll', handleScroll);

			container.removeEventListener('wheel', handleWheel);

			container.removeEventListener('keydown', handleKeyDown);

			container.removeEventListener('touchstart', handleTouchStart);

			container.removeEventListener('touchmove', handleTouchMove);

			container.removeEventListener('touchend', handleTouchEnd);

			container.removeEventListener('touchcancel', handleTouchEnd);

			window.removeEventListener('resize', handleGeometryChange);

			cancelScheduledScroll();
		};
	}, [
		handleScroll,
		pauseFollowing,
		scheduleScroll,
		scrollToBottom,
		cancelScheduledScroll,
	]);

	useLayoutEffect(() => {
		const previousVersion = previousSubmissionVersionRef.current;

		previousSubmissionVersionRef.current = submissionVersion;

		if (submissionVersion !== previousVersion) {
			resumeFollowing();
		}
	}, [submissionVersion, resumeFollowing]);

	return {
		scrollContainerRef,
		contentRef,
		showJumpToLatest,
		jumpToLatest: resumeFollowing,
	};
}
