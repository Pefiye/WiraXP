import { wiraSave } from './wiraSave.svelte';
import { localeStore } from './locale.svelte';

export interface WiraTrack {
	id: string;
	title: string;
	isDefault?: boolean;
}

export const DEFAULT_WIRA_TRACKS: WiraTrack[] = [
	{
		id: 'CFGLoQIhmow',
		title: 'lofi hip hop mix - beats to relax/study to (Part 1)',
		isDefault: true
	},
	{
		id: 'mnFy62qe5N0',
		title: 'just relax, you need it... (minecraft music w/ fire, rain & water)',
		isDefault: true
	},
	{
		id: 'dNuI6ViswoE',
		title: '4 HOURS Japanese Chill Lofi - Quiet Session for Work & Study',
		isDefault: true
	},
	{
		id: 'ReAuMFVQTyA',
		title: 'SpongeBob SquarePants Cozy Ambience | 4 Hours in Bikini Bottom',
		isDefault: true
	},
	{
		id: 'HrhzIVMC5DM',
		title: 'Cozy Farming Vibes: Relaxing Stardew Valley Music w/ farm sounds ambience',
		isDefault: true
	},
	{
		id: 'nGDk6JqfQu0',
		title: 'Genshin Impact - All Calm / Relaxing Music',
		isDefault: true
	},
	{
		id: 'LnmY5Rgpb1Y',
		title: 'Celtic Music - Fantasy Worlds Through Flute Sounds / Relaxing Medieval Music Mix',
		isDefault: true
	}
];

function loadInitialPlaylist(): WiraTrack[] {
	const raw = wiraSave.getPreference<unknown>('wiraTunesPlaylistV2', null);
	if (Array.isArray(raw) && raw.length > 0) {
		return raw.filter(
			(item): item is WiraTrack =>
				typeof item === 'object' &&
				item !== null &&
				typeof (item as WiraTrack).id === 'string' &&
				typeof (item as WiraTrack).title === 'string'
		);
	}
	return [...DEFAULT_WIRA_TRACKS];
}

export const wiraTunesStore = $state({
	isPlaying: false,
	volume: 60,
	playbackRate: 1,
	playlist: loadInitialPlaylist(),
	currentIndex: 0,
	currentTime: 0,
	duration: 0
});

function persistPlaylist() {
	wiraSave.setPreference('wiraTunesPlaylistV2', $state.snapshot(wiraTunesStore.playlist));
}

export function extractYouTubeId(url: string): string | null {
	const trimmed = url.trim();
	if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

	const match = trimmed.match(
		/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|live\/|watch\?v=|watch\?.+&v=))([a-zA-Z0-9_-]{11})/
	);
	return match ? match[1] : null;
}

async function fetchYouTubeTitle(videoId: string): Promise<string> {
	try {
		const targetUrl = `https://www.youtube.com/watch?v=${videoId}`;
		const res = await fetch(
			`https://www.youtube.com/oembed?url=${encodeURIComponent(targetUrl)}&format=json`
		);
		if (res.ok) {
			const data = (await res.json()) as { title?: string };
			if (data.title && data.title.trim()) {
				return data.title.trim();
			}
		}
	} catch {
		// Fallback jika oEmbed diblokir jaringan
	}
	return `YouTube Audio (${videoId})`;
}

export async function addYouTubeTrack(
	url: string,
	customTitle?: string
): Promise<{ ok: boolean; message: string }> {
	const videoId = extractYouTubeId(url);
	if (!videoId) {
		return { ok: false, message: localeStore.t.wiraTunes.invalidUrl };
	}

	const existingIndex = wiraTunesStore.playlist.findIndex((t) => t.id === videoId);
	if (existingIndex !== -1) {
		wiraTunesStore.currentIndex = existingIndex;
		return { ok: true, message: localeStore.t.wiraTunes.alreadyInPlaylist };
	}

	const resolvedTitle =
		customTitle && customTitle.trim() ? customTitle.trim() : await fetchYouTubeTitle(videoId);

	wiraTunesStore.playlist = [{ id: videoId, title: resolvedTitle }, ...wiraTunesStore.playlist];
	wiraTunesStore.currentIndex = 0;
	persistPlaylist();

	return { ok: true, message: localeStore.t.wiraTunes.addedTrack(resolvedTitle) };
}

export function updateTrackTitle(index: number, newTitle: string) {
	const cleaned = newTitle.trim();
	if (!cleaned || !wiraTunesStore.playlist[index]) return;
	wiraTunesStore.playlist[index] = {
		...wiraTunesStore.playlist[index],
		title: cleaned
	};
	persistPlaylist();
}

export function removeTrack(index: number) {
	if (wiraTunesStore.playlist.length <= 1) return;

	const nextList = wiraTunesStore.playlist.filter((_, idx) => idx !== index);
	wiraTunesStore.playlist = nextList;

	if (wiraTunesStore.currentIndex >= nextList.length) {
		wiraTunesStore.currentIndex = nextList.length - 1;
	} else if (index < wiraTunesStore.currentIndex) {
		wiraTunesStore.currentIndex = Math.max(0, wiraTunesStore.currentIndex - 1);
	}
	persistPlaylist();
}

export function resetDefaultPlaylist() {
	wiraTunesStore.playlist = [...DEFAULT_WIRA_TRACKS];
	wiraTunesStore.currentIndex = 0;
	persistPlaylist();
}

export function playNext() {
	if (wiraTunesStore.playlist.length === 0) return;
	wiraTunesStore.currentIndex =
		(wiraTunesStore.currentIndex + 1) % wiraTunesStore.playlist.length;
}

export function playPrev() {
	if (wiraTunesStore.playlist.length === 0) return;
	wiraTunesStore.currentIndex =
		(wiraTunesStore.currentIndex - 1 + wiraTunesStore.playlist.length) %
		wiraTunesStore.playlist.length;
}