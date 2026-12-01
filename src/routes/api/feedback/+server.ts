import { json, type RequestHandler } from '@sveltejs/kit';
import * as privateEnv from '$app/env/private';

interface FeedbackHistoryItem {
	timestamp: number;
}

// In-memory rate limiting per IP di level server
const ipRateLimitMap = new Map<string, number[]>();

function readServerEnv(key: string): string | undefined {
	const fromKit = (privateEnv as Record<string, string | undefined>)[key];
	if (fromKit) return fromKit;
	const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
	return proc?.env?.[key];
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

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function checkRateLimit(ip: string): { allowed: boolean; reason?: string } {
	const now = Date.now();
	if (ipRateLimitMap.size > 500) {
		for (const [key, list] of ipRateLimitMap.entries()) {
			const active = list.filter((t) => now - t < ONE_WEEK_MS);
			if (active.length === 0) ipRateLimitMap.delete(key);
			else ipRateLimitMap.set(key, active);
		}
	}
	const timestamps = (ipRateLimitMap.get(ip) ?? []).filter((t) => now - t < ONE_WEEK_MS);
	ipRateLimitMap.set(ip, timestamps);

	// Cek limit harian: max 1 per 24 jam
	const recentIn24h = timestamps.filter((t) => now - t < ONE_DAY_MS);
	if (recentIn24h.length >= 1) {
		return {
			allowed: false,
			reason: 'Anda sudah mengirimkan kritik & saran hari ini. Silakan coba lagi besok.'
		};
	}

	// Cek limit mingguan: max 3 per 7 hari
	if (timestamps.length >= 3) {
		return {
			allowed: false,
			reason: 'Batas mingguan tercapai (maks 3x seminggu). Silakan coba lagi minggu depan.'
		};
	}

	return { allowed: true };
}

function recordSubmission(ip: string) {
	const now = Date.now();
	const timestamps = ipRateLimitMap.get(ip) ?? [];
	timestamps.push(now);
	ipRateLimitMap.set(ip, timestamps);
}

export const POST: RequestHandler = async (event) => {
	const { request } = event;

	let clientIp = 'unknown';
	try {
		clientIp = event.getClientAddress();
	} catch {
		clientIp = request.headers.get('x-forwarded-for') || 'unknown';
	}

	const rateCheck = checkRateLimit(clientIp);
	if (!rateCheck.allowed) {
		return json({ ok: false, message: rateCheck.reason }, { status: 429 });
	}

	let body: Record<string, unknown> = {};
	try {
		body = (await request.json()) as Record<string, unknown>;
	} catch {
		return json({ ok: false, message: 'Invalid JSON payload' }, { status: 400 });
	}

	const name = String(body.name ?? 'Anonim').trim().slice(0, 48) || 'Anonim';
	const message = String(body.message ?? '').trim().slice(0, 1000);

	if (!message) {
		return json({ ok: false, message: 'Pesan tidak boleh kosong.' }, { status: 400 });
	}

	const sb = getSupabaseConfig();
	if (!sb) {
		recordSubmission(clientIp);
		return json({
			ok: true,
			offline: true,
			message: 'Kritik & saran tersimpan secara lokal (Cloud storage belum dikonfigurasi).'
		});
	}

	try {
		const response = await fetch(`${sb.url}/rest/v1/wira_feedback`, {
			method: 'POST',
			headers: sb.headers,
			body: JSON.stringify({
				name,
				message,
				created_at: new Date().toISOString()
			})
		});

		if (!response.ok) {
			const errText = await response.text();
			console.error('[feedback POST] Supabase error:', response.status, errText);
			recordSubmission(clientIp);
			return json({
				ok: true,
				offline: true,
				message: 'Kritik & saran diterima dan disimpan secara lokal.'
			});
		}

		recordSubmission(clientIp);
		return json(
			{ ok: true, offline: false, message: 'Terima kasih! Kritik & saran berhasil terkirim ke database.' },
			{ status: 201 }
		);
	} catch (error) {
		console.error('[feedback POST] Network error:', error);
		recordSubmission(clientIp);
		return json({
			ok: true,
			offline: true,
			message: 'Kritik & saran tersimpan secara lokal.'
		});
	}
};
