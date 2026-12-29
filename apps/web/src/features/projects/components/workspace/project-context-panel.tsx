'use client';

import type { ReactNode } from 'react';

import { PanelRightClose } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface ProjectContextPanelProps {
	id: string;
	isOpen: boolean;
	onClose: () => void;
	children: ReactNode;
}

export function ProjectContextPanel({
	id,
	isOpen,
	onClose,
	children,
}: ProjectContextPanelProps) {
	return (
		<aside
			id={id}
			aria-label="Project context"
			hidden={!isOpen}
			onKeyDown={(event) => {
				if (
					event.key !== 'Escape' ||
					event.defaultPrevented ||
					event.nativeEvent.isComposing
				) {
					return;
				}

				if (
					!(event.target instanceof Node) ||
					!event.currentTarget.contains(event.target)
				) {
					return;
				}

				event.preventDefault();
				onClose();
			}}
			className="
				min-h-0 w-80 shrink-0
				flex-col overflow-hidden
				border-l border-border
				bg-surface
				xl:flex
				hidden
				[[hidden]]:hidden
			"
		>
			<header
				className="
					flex h-12 shrink-0
					items-center justify-between
					gap-3 border-b border-border
					px-4
				"
			>
				<h2 className="text-sm font-semibold">Project context</h2>

				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					onClick={onClose}
					aria-label="Collapse project context"
					title="Collapse project context"
					className="text-muted-foreground"
				>
					<PanelRightClose className="size-4" aria-hidden="true" />
				</Button>
			</header>

			<div
				className="
					min-h-0 min-w-0 flex-1
					overflow-y-auto overflow-x-hidden
					overscroll-contain
				"
			>
				{isOpen && children}
			</div>
		</aside>
	);
}
