import { json, type RequestHandler } from '@sveltejs/kit';
import * as privateEnv from '$app/env/private';

interface AppValidationRule {
	maxScorePerRun: number;
	minSeconds: number;
}

interface NormalizedSubmission {
	player_name: string;
	app_id: string;
	case_id: string;
	score: number;
	time_seconds: number;
	metrics: Record<string, unknown>;
}

interface ScoreRow {
	id: string;
	player_name: string;
	app_id: string;
	case_id: string;
	score: number;
	time_seconds: number;
	metrics: Record<string, unknown>;
	created_at: string;
}

const APP_RULES: Record<string, AppValidationRule> = {
	'regex-detective': { maxScorePerRun: 2500, minSeconds: 1 },
	'logic-lab': { maxScorePerRun: 10000, minSeconds: 1 },
	'roadmap-quest': { maxScorePerRun: 5000, minSeconds: 1 },
	'conveyor-ai': { maxScorePerRun: 15000, minSeconds: 2 },
	'code-typer': { maxScorePerRun: 5000, minSeconds: 2 }
};

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function readServerEnv(key: string): string | undefined {
	const fromKit = (privateEnv as Record<string, string | undefined>)[key];
	if (fromKit) return fromKit;

	const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
	return proc?.env?.[key];
}

function isRateLimited(ip: string): boolean {
	const now = Date.now();
	if (rateLimitMap.size > 500) {
		for (const [key, entry] of rateLimitMap.entries()) {
			if (now > entry.resetAt) rateLimitMap.delete(key);
		}
	}
	const current = rateLimitMap.get(ip);
	if (!current || now > current.resetAt) {
		rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
		return false;
	}
	current.count += 1;
	return current.count > 25;
}

function toSafeInt(value: unknown, fallback = 0): number {
	const num = Number(value);
	return Number.isFinite(num) ? Math.max(0, Math.round(num)) : fallback;
}

function resolveAllowedOrigin(request: Request): string | null {
	const origin = request.headers.get('origin') || '';
	const referer = request.headers.get('referer') || '';
	const source = origin || referer;
	const configuredOrigin = (readServerEnv('ALLOWED_ORIGIN') || '').trim();

	if (!source) {
		return configuredOrigin || '*';
	}

	if (source.startsWith('http://localhost:') || source.startsWith('http://127.0.0.1:')) {
		return origin || '*';
	}

	if (configuredOrigin && source.startsWith(configuredOrigin)) {
		return configuredOrigin;
	}

	if (!configuredOrigin && origin) {
		return origin;
	}

	return null;
}

function buildCorsHeaders(allowedOrigin: string): Record<string, string> {
	return {
		'Access-Control-Allow-Origin': allowedOrigin,
		'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type',
		Vary: 'Origin'
	};
}

function getSupabaseConfig(): { url: string; headers: Record<string, string> } | null {
	const url = (readServerEnv('SUPABASE_URL') || '').trim().replace(/\/+$/, '');
	const key = (readServerEnv('SUPABASE_SERVICE_ROLE_KEY') || '').trim();

	if (!url || !key) return null;

	return {
		url,
		headers: {
			apikey: key,
			Authorization: `Bearer ${key}`,
			'Content-Type': 'application/json',
			Prefer: 'return=representation'
		}
	};
}

function sanitizePlayerName(raw: unknown): string {
	const cleaned = String(raw ?? 'GUEST-0000')
		.trim()
		.toUpperCase()
		.replace(/[^A-Z0-9_-]/g, '')
		.slice(0, 16);
	return cleaned || 'GUEST-0000';
}

function normalizePayload(body: Record<string, unknown>): NormalizedSubmission | null {
	const appId = String(body.appId ?? '').trim();
	if (!APP_RULES[appId]) return null;

	const playerName = sanitizePlayerName(body.playerName);
	const rawMetrics =
		typeof body.metrics === 'object' && body.metrics !== null && !Array.isArray(body.metrics)
			? { ...(body.metrics as Record<string, unknown>) }
			: {};

	if (appId === 'logic-lab') {
		const caseId = String(body.experimentId ?? body.caseId ?? '1').trim().slice(0, 32);
		const timeSeconds = toSafeInt(body.elapsedSeconds ?? body.timeSeconds ?? 0);
		const wireCount = toSafeInt(body.wireCount ?? rawMetrics.wireCount ?? 0);
		const rawScore = Number(body.clientCalculatedScore ?? body.score ?? 0);
		const score = Number.isFinite(rawScore) ? Math.round(rawScore) : 0;

		return {
			player_name: playerName,
			app_id: appId,
			case_id: caseId,
			score,
			time_seconds: timeSeconds,
			metrics: { ...rawMetrics, wireCount }
		};
	}

	const caseId = String(body.caseId ?? body.stationId ?? body.missionId ?? 'default')
		.trim()
		.slice(0, 32);
	const timeSeconds = toSafeInt(body.timeSeconds ?? body.timeInSeconds ?? body.elapsedSeconds ?? 0);
	const rawScore = Number(body.score ?? body.clientCalculatedScore ?? 0);
	let score = Number.isFinite(rawScore) ? Math.round(rawScore) : 0;

	if (score <= 0 && appId === 'regex-detective') {
		const basePoints = 1000;
		const hintsUsed = toSafeInt(body.hintsUsed ?? rawMetrics.hintsUsed ?? 0);
		score = Math.max(100, basePoints - timeSeconds * 2 - hintsUsed * 150);
	}

	const metrics = { ...rawMetrics };
	if (body.hintsUsed !== undefined && metrics.hintsUsed === undefined) {
		metrics.hintsUsed = body.hintsUsed;
	}
	if (body.stars !== undefined && metrics.stars === undefined) {
		metrics.stars = body.stars;
	}
	if (body.xpEarned !== undefined && metrics.xpEarned === undefined) {
		metrics.xpEarned = body.xpEarned;
	}
	if (body.wpm !== undefined && metrics.wpm === undefined) {
		metrics.wpm = body.wpm;
	}
	if (body.accuracy !== undefined && metrics.accuracy === undefined) {
		metrics.accuracy = body.accuracy;
	}

	return {
		player_name: playerName,
		app_id: appId,
		case_id: caseId,
		score,
		time_seconds: timeSeconds,
		metrics
	};
}

export const OPTIONS: RequestHandler = async ({ request }) => {
	const allowedOrigin = resolveAllowedOrigin(request);
	if (!allowedOrigin) {
		return new Response(null, { status: 403 });
	}
	return new Response(null, {
		status: 204,
		headers: buildCorsHeaders(allowedOrigin)
	});
};

export const GET: RequestHandler = async ({ url, request }) => {
	const allowedOrigin = resolveAllowedOrigin(request) ?? '*';
	const corsHeaders = buildCorsHeaders(allowedOrigin);

	const sb = getSupabaseConfig();
	if (!sb) {
		return json(
			{
				ok: false,
				offline: true,
				message: 'Supabase environment variables belum diset.',
				entries: []
			},
			{ status: 200, headers: corsHeaders }
		);
	}

	const appId = (url.searchParams.get('appId') || 'all').trim();
	const caseId = (url.searchParams.get('caseId') || 'all')
		.trim()
		.replace(/[^a-zA-Z0-9_-]/g, '')
		.slice(0, 32);
	const mode = (url.searchParams.get('mode') || 'aggregate').trim();
	const search = (url.searchParams.get('search') || '')
		.trim()
		.toUpperCase()
		.replace(/[^A-Z0-9_-]/g, '');
	const rawLimit = Number(url.searchParams.get('limit') || 50);
	const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.floor(rawLimit))) : 50;

	if (appId !== 'all' && !APP_RULES[appId]) {
		return json({ ok: false, message: 'Invalid appId filter', entries: [] }, { status: 400, headers: corsHeaders });
	}

	try {
		const params = new URLSearchParams();
		params.set('select', 'id,player_name,app_id,case_id,score,time_seconds,metrics,created_at');
		params.set('order', 'score.desc,time_seconds.asc,created_at.asc');
		params.set('limit', mode === 'aggregate' ? '500' : String(limit));

		if (appId !== 'all') {
			params.set('app_id', `eq.${appId}`);
		}
		if (caseId !== 'all' && mode !== 'aggregate') {
			params.set('case_id', `eq.${caseId}`);
		}
		if (search) {
			params.set('player_name', `ilike.*${search}*`);
		}

		const response = await fetch(`${sb.url}/rest/v1/arcade_scores?${params.toString()}`, {
			headers: sb.headers
		});

		if (!response.ok) {
			const errorText = await response.text();
			console.error('[scores GET] Supabase error:', response.status, errorText);
			return json(
				{ ok: false, message: 'Gagal mengambil data skor dari database.', entries: [] },
				{ status: 502, headers: corsHeaders }
			);
		}

		const rows = (await response.json()) as ScoreRow[];

		if (mode === 'aggregate') {
			const map = new Map<
				string,
				{
					player_name: string;
					app_id: string;
					best: Map<string, ScoreRow>;
				}
			>();

			for (const r of rows) {
				const key = `${r.player_name}::${appId === 'all' ? 'global' : r.app_id}`;
				let group = map.get(key);
				if (!group) {
					group = {
						player_name: r.player_name,
						app_id: appId === 'all' ? 'global' : r.app_id,
						best: new Map()
					};
					map.set(key, group);
				}
				const cKey = `${r.app_id}:${r.case_id}`;
				const prev = group.best.get(cKey);
				if (!prev || r.score > prev.score) {
					group.best.set(cKey, r);
				}
			}

			const aggregated: ScoreRow[] = Array.from(map.values())
				.map((g, idx) => {
					let totalScore = 0;
					let totalTime = 0;
					let latestDate = '';
					for (const item of g.best.values()) {
						totalScore += item.score;
						totalTime += item.time_seconds;
						if (!latestDate || item.created_at > latestDate) {
							latestDate = item.created_at;
						}
					}
					return {
						id: `agg-${idx}`,
						player_name: g.player_name,
						app_id: g.app_id,
						case_id: 'TOTAL',
						score: totalScore,
						time_seconds: totalTime,
						metrics: { stagesCleared: g.best.size },
						created_at: latestDate || new Date().toISOString()
					};
				})
				.sort((a, b) => b.score - a.score || a.time_seconds - b.time_seconds)
				.slice(0, limit);

			return json({ ok: true, offline: false, entries: aggregated }, { headers: corsHeaders });
		}

		return json({ ok: true, offline: false, entries: rows }, { headers: corsHeaders });
	} catch (error) {
		return json(
			{
				ok: false,
				message: error instanceof Error ? error.message : 'Internal server error',
				entries: []
			},
			{ status: 500, headers: corsHeaders }
		);
	}
};

export const POST: RequestHandler = async (event) => {
	const { request } = event;
	const allowedOrigin = resolveAllowedOrigin(request);
	if (!allowedOrigin) {
		return json({ ok: false, message: 'Forbidden origin' }, { status: 403 });
	}
	const corsHeaders = buildCorsHeaders(allowedOrigin);

	let clientIp = 'unknown';
	try {
		clientIp = event.getClientAddress();
	} catch {
		clientIp = request.headers.get('x-forwarded-for') || 'unknown';
	}

	if (isRateLimited(clientIp)) {
		return json(
			{ ok: false, message: 'Too many submissions' },
			{ status: 429, headers: corsHeaders }
		);
	}

	const sb = getSupabaseConfig();
	if (!sb) {
		return json(
			{ ok: false, offline: true, message: 'Database belum dikonfigurasi' },
			{ status: 503, headers: corsHeaders }
		);
	}

	let parsedBody: unknown;
	try {
		parsedBody = await request.json();
	} catch {
		return json({ ok: false, message: 'Invalid JSON payload' }, { status: 400, headers: corsHeaders });
	}

	if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
		return json(
			{ ok: false, message: 'Payload harus berupa JSON object' },
			{ status: 400, headers: corsHeaders }
		);
	}

	const normalized = normalizePayload(parsedBody as Record<string, unknown>);
	if (!normalized) {
		return json({ ok: false, message: 'appId tidak dikenali' }, { status: 400, headers: corsHeaders });
	}

	const rule = APP_RULES[normalized.app_id];
	if (
		!Number.isFinite(normalized.score) ||
		normalized.score <= 0 ||
		normalized.score > rule.maxScorePerRun
	) {
		return json(
			{ ok: false, message: 'Skor berada di luar batas wajar' },
			{ status: 422, headers: corsHeaders }
		);
	}

	if (normalized.time_seconds < rule.minSeconds) {
		return json(
			{ ok: false, message: 'Durasi penyelesaian terlalu singkat' },
			{ status: 422, headers: corsHeaders }
		);
	}

	try {
		const response = await fetch(`${sb.url}/rest/v1/arcade_scores`, {
			method: 'POST',
			headers: sb.headers,
			body: JSON.stringify(normalized)
		});

		if (!response.ok) {
			const errorText = await response.text();
			console.error('[scores POST] Supabase error:', response.status, errorText);
			return json({ ok: false, message: 'Gagal menyimpan skor ke database.' }, { status: 502, headers: corsHeaders });
		}

		const inserted = (await response.json()) as ScoreRow[];
		return json(
			{ ok: true, entry: inserted[0] ?? null },
			{ status: 201, headers: corsHeaders }
		);
	} catch (error) {
		return json(
			{
				ok: false,
				message: error instanceof Error ? error.message : 'Gagal menyimpan skor'
			},
			{ status: 500, headers: corsHeaders }
		);
	}
};
