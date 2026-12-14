'use client';

import type { ReactNode } from 'react';

import { ProjectsProvider } from '@/features/projects/providers/projects-provider';

import { QueryProvider } from './query-provider';
import { ThemeProvider } from './theme-provider';

interface AppProvidersProps {
	children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
	return (
		<ThemeProvider
			attribute="class"
			defaultTheme="dark"
			enableSystem={false}
			disableTransitionOnChange
		>
			<QueryProvider>
				<ProjectsProvider>{children}</ProjectsProvider>
			</QueryProvider>
		</ThemeProvider>
	);
}
