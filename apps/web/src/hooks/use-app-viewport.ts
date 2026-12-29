'use client';

import { useLayoutEffect, type RefObject } from 'react';

const VIEWPORT_HEIGHT_PROPERTY = '--app-viewport-height';

const VIEWPORT_TOP_PROPERTY = '--app-viewport-top';

const VIEWPORT_TOLERANCE = 2;

const SCALE_TOLERANCE = 0.01;

export function useAppViewport(ref: RefObject<HTMLDivElement | null>) {
	useLayoutEffect(() => {
		const element = ref.current;

		const visualViewport = window.visualViewport;

		if (!element || !visualViewport) {
			return;
		}

		let frameId: number | null = null;

		let previousHeight: number | null = null;
		let previousTop: number | null = null;

		function resetViewport() {
			element?.style.removeProperty(VIEWPORT_HEIGHT_PROPERTY);

			element?.style.removeProperty(VIEWPORT_TOP_PROPERTY);

			previousHeight = null;
			previousTop = null;
		}

		function updateViewport() {
			if (!element || !visualViewport) {
				return;
			}

			// Do not resize the application in response
			// to pinch zoom.
			const isZoomed = Math.abs(visualViewport.scale - 1) > SCALE_TOLERANCE;

			if (isZoomed) {
				resetViewport();
				return;
			}

			const layoutHeight = window.innerHeight;

			const visualHeight = visualViewport.height;

			const visualTop = Math.max(0, visualViewport.offsetTop);

			if (
				!Number.isFinite(visualHeight) ||
				visualHeight <= 0 ||
				layoutHeight <= 0
			) {
				resetViewport();
				return;
			}

			const hasHeightDifference =
				layoutHeight - visualHeight > VIEWPORT_TOLERANCE;

			const hasTopOffset = visualTop > VIEWPORT_TOLERANCE;

			// Prefer native CSS viewport sizing when
			// both viewports are effectively aligned.
			if (!hasHeightDifference && !hasTopOffset) {
				resetViewport();
				return;
			}

			const nextHeight = Math.floor(Math.min(layoutHeight, visualHeight));

			const nextTop = Math.round(visualTop);

			if (previousHeight !== nextHeight) {
				element.style.setProperty(VIEWPORT_HEIGHT_PROPERTY, `${nextHeight}px`);

				previousHeight = nextHeight;
			}

			if (previousTop !== nextTop) {
				element.style.setProperty(VIEWPORT_TOP_PROPERTY, `${nextTop}px`);

				previousTop = nextTop;
			}
		}

		function scheduleUpdate() {
			if (frameId !== null) {
				return;
			}

			frameId = window.requestAnimationFrame(() => {
				frameId = null;

				updateViewport();
			});
		}

		updateViewport();

		window.addEventListener('resize', scheduleUpdate);

		window.addEventListener('pageshow', scheduleUpdate);

		visualViewport.addEventListener('resize', scheduleUpdate);

		visualViewport.addEventListener('scroll', scheduleUpdate);

		return () => {
			window.removeEventListener('resize', scheduleUpdate);

			window.removeEventListener('pageshow', scheduleUpdate);

			visualViewport.removeEventListener('resize', scheduleUpdate);

			visualViewport.removeEventListener('scroll', scheduleUpdate);

			if (frameId !== null) {
				window.cancelAnimationFrame(frameId);
			}

			resetViewport();
		};
	}, [ref]);
}
