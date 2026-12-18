import type { ReactNode } from 'react';

import { AppShell } from '@/components/layout/app-shell';

interface WorkspaceLayoutProps {
	children: ReactNode;
}

export default function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
	return <AppShell>{children}</AppShell>;
}
