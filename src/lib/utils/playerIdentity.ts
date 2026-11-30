import { USER_NAME_STORAGE_KEY } from '$lib/constants/desktop';
import { wiraSave } from '$lib/stores/wiraSave.svelte';

/** Legacy default yang dianggap "belum punya nama". */
const LEGACY_DEFAULT_NAMES = new Set(['', 'USER', 'WIRA USER', 'GUEST-0000']);

/** Membuat nama tamu acak, mis. `GUEST-4821` (1000-9999). */
export function createGuestName(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
		const buf = new Uint32Array(1);
		crypto.getRandomValues(buf);
		return `GUEST-${(buf[0] % 9000) + 1000}`;
	}
	return `GUEST-${Math.floor(1000 + Math.random() * 9000)}`;
}

function isUnset(name: unknown): boolean {
	return typeof name !== 'string' || LEGACY_DEFAULT_NAMES.has(name.trim().toUpperCase());
}

// Cadangan dalam-memori bila getPlayerName() dipanggil sebelum ensurePlayerName().
let sessionGuestName: string | null = null;

/**
 * Pastikan ada nama pemain global yang tersimpan. Panggil sekali setelah `wiraSave.load()`.
 * Tidak boleh dipanggil di dalam `$derived` karena menulis state.
 */
export function ensurePlayerName(): string {
	const stored = wiraSave.getPreference<unknown>(USER_NAME_STORAGE_KEY, '');
	if (!isUnset(stored)) return (stored as string).trim();

	const guest = sessionGuestName ?? createGuestName();
	sessionGuestName = guest;
	wiraSave.setPreference(USER_NAME_STORAGE_KEY, guest);
	wiraSave.flushNow();
	return guest;
}

/** Baca nama pemain global (reaktif, aman dipakai di `$derived`). */
export function getPlayerName(): string {
	const stored = wiraSave.getPreference<unknown>(USER_NAME_STORAGE_KEY, '');
	if (!isUnset(stored)) return (stored as string).trim();
	sessionGuestName ??= createGuestName();
	return sessionGuestName;
}

/**
 * Simpan nama pemain global. Input kosong → kembali ke nama GUEST yang sudah ada.
 * @returns nama final yang tersimpan
 */
export function setPlayerName(next: string): string {
	const trimmed = next.trim();
	const finalName = trimmed && !isUnset(trimmed) ? trimmed : getGuestFallback();
	wiraSave.setPreference(USER_NAME_STORAGE_KEY, finalName);
	wiraSave.flushNow();
	return finalName;
}

/** Format nama seperti yang disimpan server leaderboard (A-Z 0-9 _ -, maks 16). */
export function toLeaderboardName(name: string): string {
	return (
		name
			.trim()
			.toUpperCase()
			.replace(/[^A-Z0-9_-]/g, '')
			.slice(0, 16) || 'GUEST-0000'
	);
}

function getGuestFallback(): string {
	const current = getPlayerName();
	if (/^GUEST-\d{4}$/.test(current)) return current;
	sessionGuestName ??= createGuestName();
	return sessionGuestName;
}
