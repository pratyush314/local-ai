'use client';

import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	type ReactNode,
} from 'react';

interface AppShellContextValue {
	activeConversationId: string | null;

	selectConversation: (conversationId: string) => void;

	startNewChat: () => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

interface AppShellProviderProps {
	children: ReactNode;
}

export function AppShellProvider({ children }: AppShellProviderProps) {
	const [activeConversationId, setActiveConversationId] = useState<
		string | null
	>(null);

	const selectConversation = useCallback((conversationId: string) => {
		setActiveConversationId(conversationId);
	}, []);

	const startNewChat = useCallback(() => {
		setActiveConversationId(null);
	}, []);

	const value = useMemo(
		() => ({
			activeConversationId,
			selectConversation,
			startNewChat,
		}),
		[activeConversationId, selectConversation, startNewChat],
	);

	return (
		<AppShellContext.Provider value={value}>
			{children}
		</AppShellContext.Provider>
	);
}

export function useAppShell() {
	const context = useContext(AppShellContext);

	if (!context) {
		throw new Error('useAppShell must be used within AppShellProvider');
	}

	return context;
}
