export interface ChatComposerKeyboardInput {
	key: string;
	shiftKey: boolean;
	ctrlKey: boolean;
	metaKey: boolean;
	altKey: boolean;
	repeat: boolean;
	isComposing: boolean;
}

export interface ChatComposerKeyboardOptions {
	isCoarsePointer: boolean;
	canSubmit: boolean;
}

export type ChatComposerKeyboardAction = 'native' | 'submit' | 'prevent';

export function resolveChatComposerKeyboardAction(
	input: ChatComposerKeyboardInput,
	options: ChatComposerKeyboardOptions,
): ChatComposerKeyboardAction {
	if (input.isComposing || input.key !== 'Enter') {
		return 'native';
	}

	if (input.shiftKey || input.altKey) {
		return 'native';
	}

	const isExplicitSubmission = input.ctrlKey || input.metaKey;

	const isDefaultSubmission = !options.isCoarsePointer;

	const isSubmissionShortcut = isExplicitSubmission || isDefaultSubmission;

	if (!isSubmissionShortcut) {
		return 'native';
	}

	if (input.repeat) {
		return 'prevent';
	}

	if (!options.canSubmit) {
		return isExplicitSubmission ? 'prevent' : 'native';
	}

	return 'submit';
}
