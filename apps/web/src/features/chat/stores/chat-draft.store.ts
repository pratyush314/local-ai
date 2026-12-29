import 'client-only';

import type {
	ChatDraftIdentity,
	ChatDraftKey,
	ChatDraftListener,
	ChatDraftMigrationResult,
} from '../types/chat-draft.types';

interface ChatDraftEntry {
	identity: ChatDraftIdentity;
	value: string;
}

const drafts = new Map<ChatDraftKey, ChatDraftEntry>();

const listeners = new Map<ChatDraftKey, Set<ChatDraftListener>>();

export function getChatDraftKey({
	projectId,
	conversationId,
}: ChatDraftIdentity): ChatDraftKey {
	return JSON.stringify([projectId, conversationId]);
}

function notify(key: ChatDraftKey): void {
	const subscribers = listeners.get(key);

	if (!subscribers) {
		return;
	}

	for (const listener of [...subscribers]) {
		listener();
	}
}

export function getChatDraft(identity: ChatDraftIdentity): string {
	return drafts.get(getChatDraftKey(identity))?.value ?? '';
}

export function subscribeToChatDraft(
	identity: ChatDraftIdentity,
	listener: ChatDraftListener,
): () => void {
	const key = getChatDraftKey(identity);

	let subscribers = listeners.get(key);

	if (!subscribers) {
		subscribers = new Set();

		listeners.set(key, subscribers);
	}

	subscribers.add(listener);

	return () => {
		const currentSubscribers = listeners.get(key);

		if (!currentSubscribers) {
			return;
		}

		currentSubscribers.delete(listener);

		if (currentSubscribers.size === 0) {
			listeners.delete(key);
		}
	};
}

export function setChatDraft(identity: ChatDraftIdentity, value: string): void {
	const key = getChatDraftKey(identity);

	const previousValue = drafts.get(key)?.value ?? '';

	if (previousValue === value) {
		return;
	}

	if (value.length === 0) {
		drafts.delete(key);
	} else {
		drafts.set(key, {
			identity: { ...identity },
			value,
		});
	}

	notify(key);
}

export function clearChatDraft(identity: ChatDraftIdentity): void {
	const key = getChatDraftKey(identity);

	if (drafts.delete(key)) {
		notify(key);
	}
}

export function migrateChatDraft(
	source: ChatDraftIdentity,
	destination: ChatDraftIdentity,
): ChatDraftMigrationResult {
	const sourceKey = getChatDraftKey(source);

	const destinationKey = getChatDraftKey(destination);

	if (sourceKey === destinationKey) {
		return 'same-identity';
	}

	if (source.projectId !== destination.projectId) {
		throw new Error('Cannot migrate a draft across project scopes.');
	}

	const sourceEntry = drafts.get(sourceKey);

	if (!sourceEntry) {
		return 'source-empty';
	}

	if (drafts.has(destinationKey)) {
		return 'destination-occupied';
	}

	drafts.set(destinationKey, {
		identity: { ...destination },
		value: sourceEntry.value,
	});

	drafts.delete(sourceKey);

	// Complete both mutations before notifying subscribers.
	notify(sourceKey);
	notify(destinationKey);

	return 'migrated';
}

export function clearConversationDrafts(conversationId: string): void {
	const removedKeys: ChatDraftKey[] = [];

	for (const [key, entry] of drafts) {
		if (entry.identity.conversationId === conversationId) {
			drafts.delete(key);

			removedKeys.push(key);
		}
	}

	for (const key of removedKeys) {
		notify(key);
	}
}

export function clearProjectDrafts(projectId: string): void {
	const removedKeys: ChatDraftKey[] = [];

	for (const [key, entry] of drafts) {
		if (entry.identity.projectId === projectId) {
			drafts.delete(key);

			removedKeys.push(key);
		}
	}

	for (const key of removedKeys) {
		notify(key);
	}
}

export function clearAllChatDrafts(): void {
	const removedKeys = [...drafts.keys()];

	drafts.clear();

	for (const key of removedKeys) {
		notify(key);
	}
}
