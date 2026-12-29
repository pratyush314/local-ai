export type ChatSubmissionRejectionReason =
	| 'empty-content'
	| 'generation-in-progress'
	| 'conversation-loading'
	| 'conversation-unavailable'
	| 'workspace-busy'
	| 'submission-failed';

export type ChatSubmissionResult =
	| {
			accepted: true;
	  }
	| {
			accepted: false;
			reason: ChatSubmissionRejectionReason;
	  };

export type SubmitChatMessage = (content: string) => ChatSubmissionResult;
