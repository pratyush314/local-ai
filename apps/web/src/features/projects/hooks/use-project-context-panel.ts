'use client';

import { useMediaQuery } from '@/hooks/use-media-query';
import { MEDIA_QUERIES } from '@/lib/layout/breakpoints';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

const DESKTOP_MEDIA_QUERY = MEDIA_QUERIES.projectContext;

const STORAGE_KEY = 'local-ai:project-context-open';

const desktopPreferenceListeners = new Set<() => void>();

let desktopPreferenceFallback = true;

function getDesktopPreference(): boolean {
	try {
		const value = window.localStorage.getItem(STORAGE_KEY);

		if (value === 'true') {
			return true;
		}

		if (value === 'false') {
			return false;
		}

		return desktopPreferenceFallback;
	} catch {
		return desktopPreferenceFallback;
	}
}

function getServerDesktopPreference(): boolean {
	return true;
}

function subscribeToDesktopPreference(onChange: () => void) {
	desktopPreferenceListeners.add(onChange);

	function handleStorage(event: StorageEvent) {
		if (event.key === STORAGE_KEY || event.key === null) {
			onChange();
		}
	}

	window.addEventListener('storage', handleStorage);

	return () => {
		desktopPreferenceListeners.delete(onChange);

		window.removeEventListener('storage', handleStorage);
	};
}

function setDesktopPreference(open: boolean) {
	desktopPreferenceFallback = open;

	try {
		window.localStorage.setItem(STORAGE_KEY, String(open));
	} catch {
		// Keep the in-memory preference if storage
		// is unavailable or blocked.
	}

	desktopPreferenceListeners.forEach((listener) => {
		listener();
	});
}

export function useProjectContextPanel() {
	const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);

	const isDesktopOpen = useSyncExternalStore(
		subscribeToDesktopPreference,
		getDesktopPreference,
		getServerDesktopPreference,
	);

	const [isMobileOpen, setIsMobileOpen] = useState(false);

	const isOpen = isDesktop ? isDesktopOpen : isMobileOpen;

	const openContext = useCallback(() => {
		if (isDesktop) {
			setDesktopPreference(true);
		} else {
			setIsMobileOpen(true);
		}
	}, [isDesktop]);

	const closeContext = useCallback(() => {
		if (isDesktop) {
			setDesktopPreference(false);
		} else {
			setIsMobileOpen(false);
		}
	}, [isDesktop]);

	const toggleContext = useCallback(() => {
		if (isDesktop) {
			setDesktopPreference(!getDesktopPreference());
		} else {
			setIsMobileOpen((current) => !current);
		}
	}, [isDesktop]);

	const closeMobileContext = useCallback(() => {
		setIsMobileOpen(false);
	}, []);

	useEffect(() => {
		const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);

		function handleChange(event: MediaQueryListEvent) {
			if (event.matches) {
				setIsMobileOpen(false);
			}
		}

		mediaQuery.addEventListener('change', handleChange);

		return () => {
			mediaQuery.removeEventListener('change', handleChange);
		};
	}, []);

	return {
		isDesktop,
		isOpen,

		isDesktopOpen,
		isMobileOpen: !isDesktop && isMobileOpen,

		openContext,
		closeContext,
		toggleContext,
		closeMobileContext,
	};
}
