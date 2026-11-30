import { wiraSave } from '$lib/stores/wiraSave.svelte';

export interface ArcadeScorePayload {
	playerName: string;
	appId: 'regex-detective' | 'logic-lab' | 'roadmap-quest' | 'conveyor-ai' | 'code-typer';
	caseId: string | number;
	score: number;
	timeSeconds: number;
	metrics?: Record<string, string | number | boolean>;
}

export interface ScoreboardRecord {
	id: string;
	player_name: string;
	app_id: string;
	case_id: string;
	score: number;
	time_seconds: number;
	metrics: Record<string, unknown>;
	created_at: string;
}

const LOCAL_MIRROR_KEY = 'wiraLocalArcadeRecords';

function appendLocalMirror(payload: ArcadeScorePayload) {
	const existing = wiraSave.getPreference<ScoreboardRecord[]>(LOCAL_MIRROR_KEY, []);
	const nextRecord: ScoreboardRecord = {
		id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
		player_name: payload.playerName.trim().toUpperCase() || 'GUEST-0000',
		app_id: payload.appId,
		case_id: String(payload.caseId),
		score: Math.round(payload.score),
		time_seconds: Math.max(0, Math.round(payload.timeSeconds)),
		metrics: payload.metrics ?? {},
		created_at: new Date().toISOString()
	};
	wiraSave.setPreference(LOCAL_MIRROR_KEY, [nextRecord, ...existing].slice(0, 200));
}

export function getLocalArcadeRecords(): ScoreboardRecord[] {
	return wiraSave.getPreference<ScoreboardRecord[]>(LOCAL_MIRROR_KEY, []);
}

export async function submitArcadeScore(payload: ArcadeScorePayload): Promise<boolean> {
	// Selalu simpan salinan lokal di browser agar riwayat pribadi langsung muncul
	appendLocalMirror(payload);

	try {
		const res = await fetch('/api/scores', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				...payload,
				caseId: String(payload.caseId)
			})
		});
		return res.ok;
	} catch {
		return false;
	}
}