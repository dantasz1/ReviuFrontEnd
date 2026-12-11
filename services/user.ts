import { request, uploadFile, type PickedFile } from './decks';

export type UserInfo = {
	name: string;
	username: string;
	email: string;
	currentStreak: number;
	profileImageUrl?: string;
	lastReviewDate?: string;
	timezone?: string;
};

export type Stats = {
	streak: number;
	studiedToday: boolean;
};

function asRecord(value: unknown): Record<string, unknown> {
	return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}

function pickText(...values: unknown[]) {
	for (const value of values) {
		const text = typeof value === 'string' ? value.trim() : '';
		if (text) return text;
	}
	return '';
}

export async function setProfileImage(file: PickedFile): Promise<void> {
	const uploadResult = await uploadFile<{ url?: unknown }>('/user/upload-profile-image', file);
	const imageUrl = typeof uploadResult?.url === 'string' ? uploadResult.url.trim() : '';

	if (!imageUrl) {
		throw new Error('A API não retornou o link da imagem enviada.');
	}

	await request<void>(`/user/set-profile-image?imageUrl=${encodeURIComponent(imageUrl)}`, {
		method: 'PUT',
	});
}


export async function getUserInfo(): Promise<UserInfo> {
	const raw = asRecord(await request<unknown>('/user/info'));
	const nested = asRecord(raw.user ?? raw.data);
	const source = Object.keys(nested).length > 0 ? nested : raw;

	const currentStreak = Number(source.currentStreak);

	return {
		name: pickText(source.name, source.nome),
		username: pickText(source.username, source.userName),
		email: pickText(source.email),
		currentStreak: Number.isFinite(currentStreak) && currentStreak >= 0 ? currentStreak : 0,
		profileImageUrl: pickText(source.profileImageUrl) || undefined,
		lastReviewDate: pickText(source.lastReviewDate),
		timezone: pickText(source.timezone),
	};
}

export function updateUserTimezone(timezone: string) {
	return request<void>('/user/timezone', {
		body: JSON.stringify({ timezone }),
		method: 'PUT',
	});
}

export function getStats() {
	return request<Stats>('/me/stats');
}
