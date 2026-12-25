import type { Conversation } from '../types/conversation.types';

interface ConversationGroup {
	title: string;
	conversations: Conversation[];
}

function startOfDay(date: Date): number {
	return new Date(
		date.getFullYear(),
		date.getMonth(),
		date.getDate(),
	).getTime();
}

function daysBefore(date: Date, days: number): number {
	return new Date(
		date.getFullYear(),
		date.getMonth(),
		date.getDate() - days,
	).getTime();
}

function getUpdatedTimestamp(conversation: Conversation): number {
	const timestamp = new Date(conversation.updatedAt).getTime();

	return Number.isFinite(timestamp) ? timestamp : 0;
}

export function groupConversations(
	conversations: Conversation[],
	now: Date = new Date(),
): ConversationGroup[] {
	const today = startOfDay(now);

	const yesterday = daysBefore(now, 1);

	const sevenDaysAgo = daysBefore(now, 7);

	const groups: ConversationGroup[] = [
		{
			title: 'Today',
			conversations: [],
		},
		{
			title: 'Yesterday',
			conversations: [],
		},
		{
			title: 'Previous 7 days',
			conversations: [],
		},
		{
			title: 'Older',
			conversations: [],
		},
	];

	const sorted = [...conversations].sort(
		(a, b) =>
			getUpdatedTimestamp(b) - getUpdatedTimestamp(a) ||
			a.id.localeCompare(b.id),
	);

	for (const conversation of sorted) {
		const updatedAt = new Date(conversation.updatedAt);

		const conversationDay = startOfDay(updatedAt);

		if (!Number.isFinite(conversationDay)) {
			groups[3].conversations.push(conversation);

			continue;
		}

		if (conversationDay >= today) {
			groups[0].conversations.push(conversation);
		} else if (conversationDay === yesterday) {
			groups[1].conversations.push(conversation);
		} else if (conversationDay >= sevenDaysAgo) {
			groups[2].conversations.push(conversation);
		} else {
			groups[3].conversations.push(conversation);
		}
	}

	return groups.filter((group) => group.conversations.length > 0);
}
