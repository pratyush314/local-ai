'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type CopyStatus = 'idle' | 'copied' | 'error';

export function useCopyToClipboard(resetDelay = 1800) {
	const [status, setStatus] = useState<CopyStatus>('idle');

	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const mountedRef = useRef(false);
	const requestIdRef = useRef(0);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
			requestIdRef.current += 1;

			if (timeoutRef.current !== null) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	const copy = useCallback(
		async (content: string): Promise<boolean> => {
			const requestId = ++requestIdRef.current;

			if (timeoutRef.current !== null) {
				clearTimeout(timeoutRef.current);
				timeoutRef.current = null;
			}

			let success = false;

			try {
				await navigator.clipboard.writeText(content);
				success = true;
			} catch {
				success = false;
			}

			if (!mountedRef.current || requestId !== requestIdRef.current) {
				return success;
			}

			setStatus(success ? 'copied' : 'error');

			timeoutRef.current = setTimeout(() => {
				setStatus('idle');
				timeoutRef.current = null;
			}, resetDelay);

			return success;
		},
		[resetDelay],
	);

	return {
		copy,
		status,
		isCopied: status === 'copied',
		hasError: status === 'error',
	};
}
