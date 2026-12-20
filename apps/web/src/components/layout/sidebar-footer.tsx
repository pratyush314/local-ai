'use client';

import { Settings } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/theme-toggle';

export function SidebarFooter() {
	return (
		<div className="flex items-center justify-between gap-2">
			<Button
				type="button"
				variant="ghost"
				disabled
				className="justify-start gap-2 text-muted-foreground"
			>
				<Settings className="size-4" aria-hidden="true" />
				<span>Settings</span>
			</Button>

			<ThemeToggle />
		</div>
	);
}
