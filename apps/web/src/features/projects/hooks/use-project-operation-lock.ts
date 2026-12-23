'use client';

import { useCallback, useRef, useState } from 'react';

export function useProjectOperationLock() {
	const lockedRef = useRef(false);

	const [isLocked, setIsLocked] = useState(false);

	const runExclusive = useCallback(
		async <T>(operation: () => Promise<T>): Promise<T> => {
			if (lockedRef.current) {
				throw new Error('Another project operation is already in progress.');
			}

			lockedRef.current = true;
			setIsLocked(true);

			try {
				return await operation();
			} finally {
				lockedRef.current = false;
				setIsLocked(false);
			}
		},
		[],
	);

	return {
		isLocked,
		runExclusive,
	};
}
