export interface ChatDraftIdentity {
	readonly projectId: string | null;
	readonly conversationId: string | null;
}

export type ChatDraftKey = string;

export type ChatDraftListener = () => void;

export type ChatDraftMigrationResult =
	| 'migrated'
	| 'source-empty'
	| 'destination-occupied'
	| 'same-identity';
