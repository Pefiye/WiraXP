import fs from 'node:fs';
import path from 'node:path';

// Baca file .env sederhana dari root proyek
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
	for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eqIdx = trimmed.indexOf('=');
		if (eqIdx === -1) continue;
		const key = trimmed.slice(0, eqIdx).trim();
		let val = trimmed.slice(eqIdx + 1).trim();
		if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
			val = val.slice(1, -1);
		}
		if (!process.env[key]) process.env[key] = val;
	}
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:5173';

console.log('=== 1. Cek Env Variables ===');
console.log('SUPABASE_URL:', SUPABASE_URL ? 'ADA' : 'KOSONG');
console.log('SUPABASE_SERVICE_ROLE_KEY:', SUPABASE_SERVICE_ROLE_KEY ? 'ADA' : 'KOSONG');

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
	console.error('❌ Env belum lengkap. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env');
	process.exit(1);
}

console.log('\n=== 2. Test Koneksi Langsung ke Supabase REST API ===');
try {
	const res = await fetch(`${SUPABASE_URL}/rest/v1/arcade_scores?select=id&limit=1`, {
		headers: {
			apikey: SUPABASE_SERVICE_ROLE_KEY,
			Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
		}
	});
	const text = await res.text();
	console.log('HTTP Status:', res.status);
	console.log('Response:', text);
	if (!res.ok) {
		console.error('❌ Cek apakah tabel `arcade_scores` sudah dibuat di Supabase SQL Editor.');
	} else {
		console.log('✅ Koneksi langsung ke tabel `arcade_scores` berhasil!');
	}
} catch (err) {
	console.error('❌ Gagal fetch ke Supabase:', err);
}

console.log(`\n=== 3. Test Endpoint SvelteKit (${BASE_URL}/api/scores) ===`);
try {
	const getRes = await fetch(`${BASE_URL}/api/scores?appId=logic-lab&caseId=1`);
	const getBody = await getRes.json().catch(() => null);
	console.log('GET /api/scores status:', getRes.status, getBody);

	const postRes = await fetch(`${BASE_URL}/api/scores`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			playerName: 'TEST-BOT',
			appId: 'logic-lab',
			caseId: '1',
			score: 1200,
			timeSeconds: 18,
			metrics: { wireCount: 3 }
		})
	});
	const postBody = await postRes.json().catch(() => null);
	console.log('POST /api/scores status:', postRes.status, postBody);
} catch (err) {
	console.log('ℹ️ Server dev belum jalan atau port berbeda (default 5173):', err.message);
}