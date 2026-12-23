import { AlertCircle, Check, LoaderCircle } from 'lucide-react';

import { cn } from '@/lib/utils';

import { WORKSPACE_SETUP_STEPS } from '../../constants/workspace-setup.constants';

import type { WorkspaceSetupState } from '../../types/workspace-setup.types';

type StepStatus = 'pending' | 'running' | 'completed' | 'failed';

interface WorkspaceSetupStepsProps {
	state: Exclude<WorkspaceSetupState, { status: 'idle' }>;
}

const STEP_STATUS_LABELS: Record<StepStatus, string> = {
	pending: 'Pending',
	running: 'In progress',
	completed: 'Completed',
	failed: 'Failed',
};

function getStepStatus(
	state: WorkspaceSetupStepsProps['state'],
	stepIndex: number,
): StepStatus {
	if (state.status === 'completed') {
		return 'completed';
	}

	const currentIndex = WORKSPACE_SETUP_STEPS.findIndex(
		(step) => step.id === state.stage,
	);

	if (stepIndex < currentIndex) {
		return 'completed';
	}

	if (stepIndex > currentIndex) {
		return 'pending';
	}

	return state.status === 'failed' ? 'failed' : 'running';
}

function StepIndicator({
	status,
	number,
}: {
	status: StepStatus;
	number: number;
}) {
	return (
		<div
			aria-hidden="true"
			className={cn(
				'flex size-8 shrink-0 items-center',
				'justify-center rounded-full border',
				'text-xs font-medium tabular-nums',

				status === 'pending' &&
					'border-border bg-surface text-muted-foreground',

				status === 'running' && 'border-brand/30 bg-brand/10 text-brand',

				status === 'completed' &&
					'border-success/20 bg-success/10 text-success',

				status === 'failed' &&
					'border-destructive/20 bg-destructive/10 text-destructive',
			)}
		>
			{status === 'completed' ? (
				<Check className="size-4" />
			) : status === 'running' ? (
				<LoaderCircle className="size-4 motion-safe:animate-spin" />
			) : status === 'failed' ? (
				<AlertCircle className="size-4" />
			) : (
				number
			)}
		</div>
	);
}

export function WorkspaceSetupSteps({ state }: WorkspaceSetupStepsProps) {
	return (
		<ol aria-label="Workspace setup stages" className="space-y-4">
			{WORKSPACE_SETUP_STEPS.map((step, index) => {
				const status = getStepStatus(state, index);

				return (
					<li
						key={step.id}
						aria-current={status === 'running' ? 'step' : undefined}
						className="relative flex items-start gap-3"
					>
						{index < WORKSPACE_SETUP_STEPS.length - 1 && (
							<div
								aria-hidden="true"
								className={cn(
									'absolute left-4 top-8',
									'h-[calc(100%-1rem)] w-px',
									status === 'completed' ? 'bg-success/30' : 'bg-border',
								)}
							/>
						)}

						<StepIndicator status={status} number={index + 1} />

						<div className="min-w-0 flex-1 pb-1">
							<div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
								<p
									className={cn(
										'text-sm font-medium',

										status === 'pending'
											? 'text-muted-foreground'
											: 'text-foreground',
									)}
								>
									{step.label}
								</p>

								<span
									className={cn(
										'text-xs font-medium',

										status === 'pending' && 'text-muted-foreground',

										status === 'running' && 'text-brand',

										status === 'completed' && 'text-success',

										status === 'failed' && 'text-destructive',
									)}
								>
									{STEP_STATUS_LABELS[status]}
								</span>
							</div>

							<p className="mt-1 text-xs leading-relaxed text-muted-foreground">
								{step.description}
							</p>
						</div>
					</li>
				);
			})}
		</ol>
	);
}
