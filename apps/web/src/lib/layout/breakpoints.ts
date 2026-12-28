export const BREAKPOINTS = {
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280,
	'2xl': 1536,
} as const;

export const MEDIA_QUERIES = {
	applicationSidebar: `(min-width: ${BREAKPOINTS.md}px)`,

	projectContext: `(min-width: ${BREAKPOINTS.xl}px)`,

	coarsePointer: '(pointer: coarse)',

	reducedMotion: '(prefers-reduced-motion: reduce)',
} as const;
