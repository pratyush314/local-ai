import type {
	ChatSubmissionRejectionReason,
	ChatSubmissionResult,
} from '../types/chat-submission.types';

export function acceptChatSubmission(): ChatSubmissionResult {
	return {
		accepted: true,
	};
}

export function rejectChatSubmission(
	reason: ChatSubmissionRejectionReason,
): ChatSubmissionResult {
	return {
		accepted: false,
		reason,
	};
}

export function getChatSubmissionError(
	reason: ChatSubmissionRejectionReason,
): string {
	switch (reason) {
		case 'empty-content':
			return 'Enter a message before sending.';

		case 'generation-in-progress':
			return 'Wait for the current response to finish.';

		case 'conversation-loading':
			return 'Wait for the conversation to finish loading.';

		case 'conversation-unavailable':
			return 'This conversation is currently unavailable.';

		case 'workspace-busy':
			return 'Wait for the current workspace operation to finish.';

		case 'submission-failed':
			return 'Unable to send your message. Please try again.';
	}
}
