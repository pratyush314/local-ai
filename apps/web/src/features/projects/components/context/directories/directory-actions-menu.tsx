'use client';

import { HardDrive, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DirectoryActionsMenuProps {
	disabled?: boolean;
	isCheckingAvailability?: boolean;

	onRename: () => void;
	onRemove: () => void;
	onCheckAvailability: () => void;
}

export function DirectoryActionsMenu({
	disabled = false,
	isCheckingAvailability = false,
	onRename,
	onRemove,
	onCheckAvailability,
}: DirectoryActionsMenuProps) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						disabled={disabled}
						aria-label="Workspace folder actions"
					/>
				}
			>
				<MoreHorizontal className="size-4" aria-hidden="true" />
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" className="min-w-44">
				<DropdownMenuItem disabled={disabled} onClick={onRename}>
					<Pencil className="size-4" />
					Rename folder
				</DropdownMenuItem>

				<DropdownMenuItem
					disabled={disabled || isCheckingAvailability}
					onClick={onCheckAvailability}
				>
					<HardDrive className="size-4" />
					Check availability
				</DropdownMenuItem>

				<DropdownMenuSeparator />

				<DropdownMenuItem
					disabled={disabled}
					onClick={onRemove}
					className="text-destructive focus:text-destructive"
				>
					<Trash2 className="size-4" />
					Remove folder
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
