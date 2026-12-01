import type { Locale } from '$lib/i18n/types';
import { localizeCareerTracks } from './roadmapEnData';

export type TrackId = 'frontend' | 'backend' | 'devops';

export type PuzzleType = 'pipeline-order' | 'http-gate' | 'flexbox-align';

export type StationStatus = 'mastered' | 'active' | 'locked';

export interface PipelineCard {
	id: string;
	label: string;
}

export interface PipelineSlot {
	stepNumber: number;
	title: string;
	placeholder: string;
}

export interface HttpScenario {
	id: string;
	prompt: string;
	endpoint: string;
	correctCode: string;
}

export interface HttpGateOption {
	code: string;
	label: string;
	desc: string;
}

export interface FlexboxConfig {
	initialJustify: 'flex-start' | 'center' | 'flex-end';
	initialAlign: 'flex-start' | 'center' | 'flex-end';
	targetJustify: 'flex-start' | 'center' | 'flex-end';
	targetAlign: 'flex-start' | 'center' | 'flex-end';
	itemLabel: string;
	itemIcon?: string;
}

export interface StationNode {
	id: string;
	trackId: TrackId;
	order: number;
	fileName: string;
	codeLabel: string;
	title: string;
	category: string;
	isBoss: boolean;
	puzzleType: PuzzleType;
	objective: string;
	howToPlay: string[];
	hint: string;
	timeLimit: number;
	baseXp: number;
	verifyButtonLabel: string;
	pipelineSlots?: PipelineSlot[];
	pipelineCards?: PipelineCard[];
	correctOrder?: string[];
	httpGates?: HttpGateOption[];
	httpScenarios?: HttpScenario[];
	flexboxConfig?: FlexboxConfig;
}

export interface CareerTrack {
	id: TrackId;
	title: string;
	subtitle: string;
	lineBadge: string;
	description: string;
	stations: StationNode[];
}

export interface StationCompletion {
	stars: 1 | 2 | 3;
	bestTimeRemaining: number;
	bestScore: number;
	xpEarned: number;
}

export interface ArcadeRunEntry {
	id: string;
	stationId: string;
	stationTitle: string;
	trackId: TrackId;
	score: number;
	xpEarned: number;
	stars: 1 | 2 | 3;
	timestamp: number;
}

export interface RoadmapQuestStats {
	callSign: string;
	xp: number;
	totalArcadeScore: number;
	activeTrackId: TrackId;
	completedStations: Record<string, StationCompletion>;
	arcadeHistory: ArcadeRunEntry[];
}

export function createDefaultCallSign(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
		const buf = new Uint32Array(1);
		crypto.getRandomValues(buf);
		const num = (buf[0] % 9000) + 1000;
		return `GUEST-${num}`;
	}
	const fallbackNum = Math.floor(1000 + Math.random() * 9000);
	return `GUEST-${fallbackNum}`;
}

export function createInitialRoadmapStats(): RoadmapQuestStats {
	return {
		callSign: createDefaultCallSign(),
		xp: 0,
		totalArcadeScore: 0,
		activeTrackId: 'frontend',
		completedStations: {},
		arcadeHistory: []
	};
}

export const CAREER_TRACKS: CareerTrack[] = [
	// ============================================================================
	// TRACK 1: FRONTEND WEB NAVIGATOR (10 STATIONS — BOSS AT #05 & #10)
	// ============================================================================
	{
		id: 'frontend',
		title: 'Frontend Web Navigator',
		subtitle: 'Interfaces, browser & modern web',
		lineBadge: 'FRONTEND LINE',
		description: '10 misi dari dasar HTTP, HTML/CSS, Git, Async JS, hingga Production Deploy!',
		stations: [
			{
				id: 'fe-1',
				trackId: 'frontend',
				order: 1,
				fileName: 'Node_01_Internet_HTTP.map',
				codeLabel: '01 / START',
				title: 'Internet & HTTP',
				category: 'Web Protocol & Status Codes',
				isBoss: false,
				puzzleType: 'http-gate',
				objective:
					'Arahkan 3 paket data yang masuk dari browser menuju gerbang HTTP Status Code yang tepat!',
				howToPlay: [
					'Baca kondisi request pada kotak hitam "INCOMING PACKET".',
					'Klik salah satu tombol gerbang hijau di bawah (200 OK, 404, atau 500).',
					'Selesaikan seluruh 3 paket untuk membuka Stasiun #02!'
				],
				hint: '200 OK = halaman ditemukan, 404 Not Found = halaman tidak ada, 500 = server crash.',
				timeLimit: 45,
				baseXp: 300,
				verifyButtonLabel: 'Selesaikan Semua Paket di Atas',
				httpGates: [
					{ code: '200', label: '200 OK', desc: 'Sukses / File ditemukan' },
					{ code: '404', label: '404 Not Found', desc: 'Halaman tidak ada' },
					{ code: '500', label: '500 Server Error', desc: 'Server mengalami crash' }
				],
				httpScenarios: [
					{
						id: 'fe1-s1',
						prompt: 'Webserver berhasil menemukan file index.html!',
						endpoint: 'GET /index.html',
						correctCode: '200'
					},
					{
						id: 'fe1-s2',
						prompt: 'Halaman rahasia /secret-egg.html tidak ditemukan!',
						endpoint: 'GET /secret-egg.html',
						correctCode: '404'
					},
					{
						id: 'fe1-s3',
						prompt: 'Runtime crash terjadi saat merender komponen server!',
						endpoint: 'POST /api/render',
						correctCode: '500'
					}
				]
			},
			{
				id: 'fe-2',
				trackId: 'frontend',
				order: 2,
				fileName: 'Node_02_Semantic_HTML5.map',
				codeLabel: '02 / STATION',
				title: 'Semantic HTML5 Structure',
				category: 'Accessible Document Tree',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun kerangka tag semantik HTML5 dari bagian paling atas halaman hingga penutup bawah!',
				howToPlay: [
					'Klik tag HTML5 di bawah untuk mengurutkan struktur halaman web.',
					'Mulai dari navigasi atas (<header>), konten inti (<main>), lalu penutup (<footer>).',
					'Klik "Verify HTML Tree" untuk memvalidasi.'
				],
				hint: 'Urutan struktur halaman web: <header> -> <main> -> <footer>.',
				timeLimit: 40,
				baseXp: 350,
				verifyButtonLabel: 'Verify HTML Tree',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Top Navigation', placeholder: 'Klik tag pembuka atas' },
					{ stepNumber: 2, title: '2. Primary Content', placeholder: 'Klik tag konten utama' },
					{ stepNumber: 3, title: '3. Bottom Copyright', placeholder: 'Klik tag penutup bawah' }
				],
				pipelineCards: [
					{ id: 'html-footer', label: '<footer>© 2026 WiraXP</footer>' },
					{ id: 'html-header', label: '<header><nav>Menu</nav></header>' },
					{ id: 'html-main', label: '<main><article>Quest</article></main>' }
				],
				correctOrder: ['html-header', 'html-main', 'html-footer']
			},
			{
				id: 'fe-3',
				trackId: 'frontend',
				order: 3,
				fileName: 'Node_03_CSS_Flexbox.map',
				codeLabel: '03 / STATION',
				title: 'CSS Flexbox Warehouse',
				category: 'Layout & Centering',
				isBoss: false,
				puzzleType: 'flexbox-align',
				objective:
					'Atur justify-content dan align-items agar peti telur emas mendarat tepat di tengah TARGET ZONE!',
				howToPlay: [
					'Klik tombol justify-content untuk menggeser peti secara horizontal.',
					'Klik tombol align-items untuk menggeser peti secara vertikal.',
					'Setelah peti berada tepat di tengah kotak target, klik "Lock Layout".'
				],
				hint: 'Pilih "center" pada justify-content dan "center" pada align-items.',
				timeLimit: 40,
				baseXp: 400,
				verifyButtonLabel: 'Lock Layout',
				flexboxConfig: {
					initialJustify: 'flex-start',
					initialAlign: 'flex-start',
					targetJustify: 'center',
					targetAlign: 'center',
					itemLabel: 'EGG_CRATE',
					itemIcon: 'egg-fill'
				}
			},
			{
				id: 'fe-4',
				trackId: 'frontend',
				order: 4,
				fileName: 'Node_04_Git_Workflow.map',
				codeLabel: '04 / STATION',
				title: 'Git & Version Control',
				category: 'Git Flow Pipeline',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun 3 kartu perintah terminal Git untuk mengirim perubahan kode dari laptop ke GitHub!',
				howToPlay: [
					'Klik kartu perintah di bawah untuk mengisi Slot 1 sampai 3.',
					'Urutkan dari staging (add), simpan snapshot (commit), lalu unggah (push).',
					'Klik tombol hijau "Verify Pipeline".'
				],
				hint: 'Urutan wajib Git: git add . -> git commit -m "..." -> git push origin main.',
				timeLimit: 45,
				baseXp: 450,
				verifyButtonLabel: 'Verify Pipeline',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Staging Area', placeholder: 'Klik perintah tahap 1' },
					{ stepNumber: 2, title: '2. Local Commit', placeholder: 'Klik perintah tahap 2' },
					{ stepNumber: 3, title: '3. Remote Cloud', placeholder: 'Klik perintah tahap 3' }
				],
				pipelineCards: [
					{ id: 'git-push', label: 'git push origin main' },
					{ id: 'git-add', label: 'git add .' },
					{ id: 'git-commit', label: 'git commit -m "feat: egg"' }
				],
				correctOrder: ['git-add', 'git-commit', 'git-push']
			},
			{
				id: 'fe-5',
				trackId: 'frontend',
				order: 5,
				fileName: 'Node_05_MIDBOSS_API_Fetch_Guard.map',
				codeLabel: '05 / MID-BOSS',
				title: 'MID-BOSS: Browser Fetch & API Guard',
				category: 'Client-Server Error Handling',
				isBoss: true,
				puzzleType: 'http-gate',
				objective:
					'MID-BOSS ACT I: Tangani 3 respons API dari backend saat aplikasi web melakukan fetch data!',
				howToPlay: [
					'Analisis respons dari API endpoint di kotak hitam.',
					'Pilih status code yang sesuai (200 JSON OK, 400 Bad Request, atau 429 Too Many Requests).',
					'Tuntaskan Mid-Boss untuk membuka Babak II (Stasiun #06–#10)!'
				],
				hint: '200 = payload valid, 400 = format JSON salah, 429 = spam request melebihi batas.',
				timeLimit: 45,
				baseXp: 700,
				verifyButtonLabel: 'Selesaikan Semua Paket di Atas',
				httpGates: [
					{ code: '200', label: '200 JSON OK', desc: 'Data JSON valid diterima' },
					{ code: '400', label: '400 Bad Request', desc: 'Parameter input klien cacat' },
					{ code: '429', label: '429 Rate Limit', desc: 'Terlalu banyak request/detik' }
				],
				httpScenarios: [
					{
						id: 'fe5-s1',
						prompt: 'Endpoint mengembalikan array daftar skor pemain dalam JSON!',
						endpoint: 'GET /api/leaderboard',
						correctCode: '200'
					},
					{
						id: 'fe5-s2',
						prompt: 'Form mengirim field email kosong ke endpoint pendaftaran!',
						endpoint: 'POST /api/register',
						correctCode: '400'
					},
					{
						id: 'fe5-s3',
						prompt: 'Script bot menekan tombol submit 500 kali dalam 1 detik!',
						endpoint: 'POST /api/guess',
						correctCode: '429'
					}
				]
			},
			{
				id: 'fe-6',
				trackId: 'frontend',
				order: 6,
				fileName: 'Node_06_Async_JS_Lifecycle.map',
				codeLabel: '06 / STATION',
				title: 'Async JavaScript Lifecycle',
				category: 'Promises & Data Fetching',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Urutkan tahapan pengambilan data asynchronous di JavaScript hingga tampil di layar!',
				howToPlay: [
					'Panggil jaringan dulu (fetch), ubah stream ke JSON (await res.json), lalu render ke DOM.',
					'Klik kartu kode di bawah secara berurutan.',
					'Klik "Run Async Flow" untuk verifikasi.'
				],
				hint: 'Urutan Fetch API: fetch(...) -> await res.json() -> renderEggUI(data).',
				timeLimit: 45,
				baseXp: 500,
				verifyButtonLabel: 'Run Async Flow',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Network Request', placeholder: 'Klik langkah async 1' },
					{ stepNumber: 2, title: '2. Parse JSON Body', placeholder: 'Klik langkah async 2' },
					{ stepNumber: 3, title: '3. Update DOM View', placeholder: 'Klik langkah async 3' }
				],
				pipelineCards: [
					{ id: 'js-render', label: 'renderEggUI(data);' },
					{ id: 'js-fetch', label: "const res = await fetch('/api/egg');" },
					{ id: 'js-json', label: 'const data = await res.json();' }
				],
				correctOrder: ['js-fetch', 'js-json', 'js-render']
			},
			{
				id: 'fe-7',
				trackId: 'frontend',
				order: 7,
				fileName: 'Node_07_Toast_Overlay_Align.map',
				codeLabel: '07 / STATION',
				title: 'Floating Toast Positioning',
				category: 'Responsive UI Alignment',
				isBoss: false,
				puzzleType: 'flexbox-align',
				objective:
					'Posisikan notifikasi alert ke pojok kanan atas layar agar tidak menutupi konten utama!',
				howToPlay: [
					'Atur justify-content dan align-items hingga TOAST_ALERT masuk ke TARGET ZONE.',
					'Target berada di pojok kanan atas.',
					'Klik "Pin Notification" jika sudah pas.'
				],
				hint: 'Pojok kanan atas membutuhkan justify-content: flex-end dan align-items: flex-start.',
				timeLimit: 40,
				baseXp: 520,
				verifyButtonLabel: 'Pin Notification',
				flexboxConfig: {
					initialJustify: 'center',
					initialAlign: 'flex-end',
					targetJustify: 'flex-end',
					targetAlign: 'flex-start',
					itemLabel: 'TOAST_ALERT',
					itemIcon: 'bell-fill'
				}
			},
			{
				id: 'fe-8',
				trackId: 'frontend',
				order: 8,
				fileName: 'Node_08_Reactive_State_Hydration.map',
				codeLabel: '08 / STATION',
				title: 'Reactive State & Hydration',
				category: 'Modern Framework Runtime',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun urutan siklus hidup komponen modern (Svelte/React) saat melakukan hydration di browser!',
				howToPlay: [
					'Inisialisasi state reaktif dulu, ikat event listener DOM, lalu jalankan efek samping.',
					'Klik kartu di bawah secara berurutan.',
					'Klik "Hydrate Component".'
				],
				hint: 'Urutan: initReactiveState() -> hydrateDomEvents() -> runMountEffects().',
				timeLimit: 45,
				baseXp: 550,
				verifyButtonLabel: 'Hydrate Component',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. State Allocation', placeholder: 'Klik tahap runtime 1' },
					{ stepNumber: 2, title: '2. Event Binding', placeholder: 'Klik tahap runtime 2' },
					{ stepNumber: 3, title: '3. Effect Execution', placeholder: 'Klik tahap runtime 3' }
				],
				pipelineCards: [
					{ id: 'rt-effect', label: 'runMountEffects();' },
					{ id: 'rt-state', label: 'const count = $state(0);' },
					{ id: 'rt-bind', label: 'hydrateDomEvents(root);' }
				],
				correctOrder: ['rt-state', 'rt-bind', 'rt-effect']
			},
			{
				id: 'fe-9',
				trackId: 'frontend',
				order: 9,
				fileName: 'Node_09_Frontend_Security_CORS.map',
				codeLabel: '09 / STATION',
				title: 'Web Security & CORS Shield',
				category: 'Browser Origin & Auth Policy',
				isBoss: false,
				puzzleType: 'http-gate',
				objective:
					'Evaluasi 3 skenario kebijakan keamanan browser & autentikasi token sebelum rilis final!',
				howToPlay: [
					'Baca log keamanan browser pada kotak hitam.',
					'Pilih respons status yang tepat (200 Preflight OK, 401 Session Expired, atau 403 CORS Blocked).',
					'Selesaikan seluruh 3 cek untuk membuka Final Boss!'
				],
				hint: '200 = origin diizinkan, 401 = token kedaluwarsa, 403 = domain asing ditolak CORS.',
				timeLimit: 45,
				baseXp: 600,
				verifyButtonLabel: 'Selesaikan Semua Paket di Atas',
				httpGates: [
					{ code: '200', label: '200 Origin Allowed', desc: 'Header Access-Control valid' },
					{ code: '401', label: '401 Token Expired', desc: 'Sesi login sudah habis' },
					{ code: '403', label: '403 CORS Blocked', desc: 'Domain tidak terdaftar di whitelist' }
				],
				httpScenarios: [
					{
						id: 'fe9-s1',
						prompt: 'Domain resmi wiraxp.vercel.app lulus pengecekan preflight!',
						endpoint: 'OPTIONS /api/sync',
						correctCode: '200'
					},
					{
						id: 'fe9-s2',
						prompt: 'JWT Bearer token milik user melewati batas masa berlaku!',
						endpoint: 'GET /api/profile',
						correctCode: '401'
					},
					{
						id: 'fe9-s3',
						prompt: 'Situs mencurigakan evil-clone.xyz mencoba mencuri data API!',
						endpoint: 'GET /api/vault-secret',
						correctCode: '403'
					}
				]
			},
			{
				id: 'fe-10',
				trackId: 'frontend',
				order: 10,
				fileName: 'Node_10_FINAL_BOSS_Master_Deploy.map',
				codeLabel: '10 / FINAL BOSS',
				title: 'Master Deploy (Crack The Egg)',
				category: 'Production Build & Edge Release',
				isBoss: true,
				puzzleType: 'pipeline-order',
				objective:
					'FINAL BOSS: Susun alur rilis produksi dengan urutan yang aman untuk merilis WiraXP dan memecahkan Telur Emas!',
				howToPlay: [
					'Cek tipe & lint kode dulu (check), kompilasi bundle produksi (build), lalu deploy ke cloud.',
					'Klik kartu perintah di bawah untuk mengisi Slot 1 sampai 3.',
					'Tekan "Launch & Crack Egg" untuk menamatkan jalur Frontend!'
				],
				hint: 'Urutan rilis: npm run check -> npm run build -> vercel --prod.',
				timeLimit: 45,
				baseXp: 1000,
				verifyButtonLabel: 'Launch & Crack Egg',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Type & Lint Check', placeholder: 'Klik perintah rilis 1' },
					{ stepNumber: 2, title: '2. Production Bundle', placeholder: 'Klik perintah rilis 2' },
					{ stepNumber: 3, title: '3. Cloud Edge Deploy', placeholder: 'Klik perintah rilis 3' }
				],
				pipelineCards: [
					{ id: 'deploy-prod', label: 'vercel --prod' },
					{ id: 'npm-check', label: 'npm run check' },
					{ id: 'npm-build', label: 'npm run build' }
				],
				correctOrder: ['npm-check', 'npm-build', 'deploy-prod']
			}
		]
	},

	// ============================================================================
	// TRACK 2: BACKEND ENGINEER (10 STATIONS — BOSS AT #05 & #10)
	// ============================================================================
	{
		id: 'backend',
		title: 'Backend Engineer',
		subtitle: 'APIs, databases & distributed systems',
		lineBadge: 'BACKEND LINE',
		description: '10 misi arsitektur REST API, SQL, Redis Cache, ACID Transaction, hingga Cloud Release!',
		stations: [
			{
				id: 'be-1',
				trackId: 'backend',
				order: 1,
				fileName: 'Node_01_REST_API_Guards.map',
				codeLabel: '01 / START',
				title: 'REST API & Auth Guards',
				category: 'API Security & Status',
				isBoss: false,
				puzzleType: 'http-gate',
				objective:
					'Tentukan kode status REST API yang tepat untuk 3 skenario keamanan endpoint berikut!',
				howToPlay: [
					'Baca skenario API pada kotak hitam di atas.',
					'Klik kode respons yang tepat (201 Created, 401 Unauthorized, atau 403 Forbidden).',
					'Selesaikan 3 request untuk membuka Stasiun #02!'
				],
				hint: '201 = data berhasil dibuat, 401 = belum login/token kosong, 403 = akses ditolak.',
				timeLimit: 45,
				baseXp: 300,
				verifyButtonLabel: 'Selesaikan Semua Paket di Atas',
				httpGates: [
					{ code: '201', label: '201 Created', desc: 'Resource baru tersimpan' },
					{ code: '401', label: '401 Unauthorized', desc: 'Token belum disertakan' },
					{ code: '403', label: '403 Forbidden', desc: 'Role tidak diizinkan' }
				],
				httpScenarios: [
					{
						id: 'be1-s1',
						prompt: 'Skor baru pemain berhasil disimpan ke database!',
						endpoint: 'POST /api/scores',
						correctCode: '201'
					},
					{
						id: 'be1-s2',
						prompt: 'Request masuk tanpa header Authorization token!',
						endpoint: 'GET /api/vault/key',
						correctCode: '401'
					},
					{
						id: 'be1-s3',
						prompt: 'User biasa mencoba mengakses endpoint khusus Admin!',
						endpoint: 'DELETE /api/admin/reset',
						correctCode: '403'
					}
				]
			},
			{
				id: 'be-2',
				trackId: 'backend',
				order: 2,
				fileName: 'Node_02_SQL_Query.map',
				codeLabel: '02 / STATION',
				title: 'Relational SQL Query',
				category: 'Database Query Execution',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun klausa perintah SQL dengan struktur yang benar untuk mengambil kunci rahasia dari tabel!',
				howToPlay: [
					'Klik kartu klausa SQL di bawah untuk mengisi Slot 1 sampai 3.',
					'Pilih kolom dulu (SELECT), tentukan tabel (FROM), lalu saring datanya (WHERE).',
					'Klik tombol "Execute Query" untuk menjalankan.'
				],
				hint: 'Struktur dasar SQL: SELECT ... -> FROM ... -> WHERE ...',
				timeLimit: 40,
				baseXp: 350,
				verifyButtonLabel: 'Execute Query',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Target Columns', placeholder: 'Klik klausa SQL 1' },
					{ stepNumber: 2, title: '2. Source Table', placeholder: 'Klik klausa SQL 2' },
					{ stepNumber: 3, title: '3. Filter Condition', placeholder: 'Klik klausa SQL 3' }
				],
				pipelineCards: [
					{ id: 'sql-where', label: "WHERE status = 'CRACKED';" },
					{ id: 'sql-select', label: 'SELECT cipher_key' },
					{ id: 'sql-from', label: 'FROM egg_vaults' }
				],
				correctOrder: ['sql-select', 'sql-from', 'sql-where']
			},
			{
				id: 'be-3',
				trackId: 'backend',
				order: 3,
				fileName: 'Node_03_Middleware_Chain.map',
				codeLabel: '03 / STATION',
				title: 'Middleware Request Pipeline',
				category: 'Express / Server Hooks',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Urutkan rantai middleware server agar request disaring sebelum menyentuh controller bisnis!',
				howToPlay: [
					'Tahan spammer dulu (rateLimiter), verifikasi identitas (verifyJwt), lalu jalankan controller.',
					'Klik kartu middleware di bawah sesuai urutan eksekusi.',
					'Klik "Mount Pipeline".'
				],
				hint: 'Urutan aman: rateLimiter() -> verifyJwtToken() -> createScoreController().',
				timeLimit: 40,
				baseXp: 400,
				verifyButtonLabel: 'Mount Pipeline',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Traffic Guard', placeholder: 'Klik middleware 1' },
					{ stepNumber: 2, title: '2. Auth Verification', placeholder: 'Klik middleware 2' },
					{ stepNumber: 3, title: '3. Business Handler', placeholder: 'Klik handler 3' }
				],
				pipelineCards: [
					{ id: 'mw-ctrl', label: 'createScoreController(req, res)' },
					{ id: 'mw-rate', label: 'rateLimiter({ max: 60 })' },
					{ id: 'mw-jwt', label: 'verifyJwtToken(req)' }
				],
				correctOrder: ['mw-rate', 'mw-jwt', 'mw-ctrl']
			},
			{
				id: 'be-4',
				trackId: 'backend',
				order: 4,
				fileName: 'Node_04_Queue_Worker.map',
				codeLabel: '04 / STATION',
				title: 'Dead-Letter Queue Router',
				category: 'Asynchronous Worker Routing',
				isBoss: false,
				puzzleType: 'flexbox-align',
				objective:
					'Arahkan paket pesan prioritas ke sudut kanan bawah menuju node pemulihan worker!',
				howToPlay: [
					'Atur justify-content dan align-items hingga MSG_QUEUE masuk ke TARGET ZONE.',
					'Perhatikan kotak target berada di pojok kanan bawah.',
					'Klik "Sync Worker" jika posisi sudah pas.'
				],
				hint: 'Set justify-content: flex-end dan align-items: flex-end.',
				timeLimit: 40,
				baseXp: 450,
				verifyButtonLabel: 'Sync Worker',
				flexboxConfig: {
					initialJustify: 'flex-start',
					initialAlign: 'center',
					targetJustify: 'flex-end',
					targetAlign: 'flex-end',
					itemLabel: 'MSG_QUEUE',
					itemIcon: 'envelope-arrow-up'
				}
			},
			{
				id: 'be-5',
				trackId: 'backend',
				order: 5,
				fileName: 'Node_05_MIDBOSS_ACID_Commit.map',
				codeLabel: '05 / MID-BOSS',
				title: 'MID-BOSS: Vault ACID Transaction',
				category: 'Atomic Database Ledger',
				isBoss: true,
				puzzleType: 'pipeline-order',
				objective:
					'MID-BOSS ACT I: Susun transaksi database ACID secara atomik agar saldo skor & brankas tidak korup!',
				howToPlay: [
					'Buka transaksi dulu (BEGIN), ubah data brankas (UPDATE), lalu simpan permanen (COMMIT).',
					'Klik kartu di bawah secara berurutan.',
					'Tekan "Commit Transaction" untuk membuka Babak II!'
				],
				hint: 'Urutan ACID: BEGIN TRANSACTION; -> UPDATE vaults ... -> COMMIT;',
				timeLimit: 45,
				baseXp: 700,
				verifyButtonLabel: 'Commit Transaction',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Open Transaction', placeholder: 'Klik langkah ACID 1' },
					{ stepNumber: 2, title: '2. Mutate Ledger', placeholder: 'Klik langkah ACID 2' },
					{ stepNumber: 3, title: '3. Persist Changes', placeholder: 'Klik langkah ACID 3' }
				],
				pipelineCards: [
					{ id: 'tx-commit', label: 'COMMIT;' },
					{ id: 'tx-begin', label: 'BEGIN TRANSACTION;' },
					{ id: 'tx-update', label: 'UPDATE vaults SET open = true;' }
				],
				correctOrder: ['tx-begin', 'tx-update', 'tx-commit']
			},
			{
				id: 'be-6',
				trackId: 'backend',
				order: 6,
				fileName: 'Node_06_Redis_Cache_Aside.map',
				codeLabel: '06 / STATION',
				title: 'Redis Cache-Aside Flow',
				category: 'In-Memory Caching Strategy',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun pola Cache-Aside saat terjadi cache miss agar query berikutnya berjalan dalam hitungan milidetik!',
				howToPlay: [
					'Cek Redis dulu (GET), ambil dari PostgreSQL jika kosong (SELECT), lalu simpan ke Redis (SETEX).',
					'Klik kartu perintah di bawah secara berurutan.',
					'Klik "Warm Cache".'
				],
				hint: 'Urutan Cache-Aside: redis.get() -> db.query() -> redis.setex().',
				timeLimit: 45,
				baseXp: 500,
				verifyButtonLabel: 'Warm Cache',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Check Memory Cache', placeholder: 'Klik langkah cache 1' },
					{ stepNumber: 2, title: '2. Fallback DB Query', placeholder: 'Klik langkah cache 2' },
					{ stepNumber: 3, title: '3. Populate TTL Key', placeholder: 'Klik langkah cache 3' }
				],
				pipelineCards: [
					{ id: 'rd-set', label: "await redis.setex('top10', 60, rows);" },
					{ id: 'rd-get', label: "const hit = await redis.get('top10');" },
					{ id: 'rd-db', label: 'const rows = await db.query(SQL);' }
				],
				correctOrder: ['rd-get', 'rd-db', 'rd-set']
			},
			{
				id: 'be-7',
				trackId: 'backend',
				order: 7,
				fileName: 'Node_07_Webhook_Idempotency.map',
				codeLabel: '07 / STATION',
				title: 'Webhook & Idempotency Gate',
				category: 'Event-Driven Reliability',
				isBoss: false,
				puzzleType: 'http-gate',
				objective:
					'Validasi 3 event webhook masuk agar pembayaran / skor ganda tidak pernah diproses dua kali!',
				howToPlay: [
					'Baca log event webhook pada kotak hitam.',
					'Pilih status HTTP yang sesuai (200 Processed, 409 Duplicate Event, atau 422 Invalid HMAC).',
					'Selesaikan 3 event untuk lanjut ke Stasiun #08!'
				],
				hint: '200 = event baru sukses, 409 = event ID sudah pernah diproses, 422 = signature HMAC palsu.',
				timeLimit: 45,
				baseXp: 550,
				verifyButtonLabel: 'Selesaikan Semua Paket di Atas',
				httpGates: [
					{ code: '200', label: '200 Event Ack', desc: 'Signature valid & event baru' },
					{ code: '409', label: '409 Conflict', desc: 'Idempotency key duplikat' },
					{ code: '422', label: '422 Unprocessable', desc: 'Signature HMAC tidak cocok' }
				],
				httpScenarios: [
					{
						id: 'be7-s1',
						prompt: 'Webhook event_991 dengan HMAC valid diterima pertama kali!',
						endpoint: 'POST /webhooks/github',
						correctCode: '200'
					},
					{
						id: 'be7-s2',
						prompt: 'Retry otomatis mengirim ulang event_991 yang sudah tercatat!',
						endpoint: 'POST /webhooks/github',
						correctCode: '409'
					},
					{
						id: 'be7-s3',
						prompt: 'Payload webhook memiliki header X-Hub-Signature yang rusak!',
						endpoint: 'POST /webhooks/payment',
						correctCode: '422'
					}
				]
			},
			{
				id: 'be-8',
				trackId: 'backend',
				order: 8,
				fileName: 'Node_08_Shard_Rebalancer.map',
				codeLabel: '08 / STATION',
				title: 'Database Shard Rebalancer',
				category: 'Horizontal Partitioning',
				isBoss: false,
				puzzleType: 'flexbox-align',
				objective:
					'Pindahkan partisi data utama ke node koordinat bawah-tengah untuk menyeimbangkan beban cluster!',
				howToPlay: [
					'Atur justify-content dan align-items hingga SHARD_04 masuk ke TARGET ZONE.',
					'Target berada di bagian tengah bawah.',
					'Klik "Rebalance Shard".'
				],
				hint: 'Set justify-content: center dan align-items: flex-end.',
				timeLimit: 40,
				baseXp: 560,
				verifyButtonLabel: 'Rebalance Shard',
				flexboxConfig: {
					initialJustify: 'flex-end',
					initialAlign: 'flex-start',
					targetJustify: 'center',
					targetAlign: 'flex-end',
					itemLabel: 'SHARD_04',
					itemIcon: 'archive'
				}
			},
			{
				id: 'be-9',
				trackId: 'backend',
				order: 9,
				fileName: 'Node_09_Zero_Downtime_Migration.map',
				codeLabel: '09 / STATION',
				title: 'Zero-Downtime Schema Migration',
				category: 'Safe Database Evolution',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun strategi expand-and-contract agar migrasi kolom tabel produksi tidak mengunci trafik user!',
				howToPlay: [
					'Tambah kolom nullable dulu (ADD COLUMN), isi data lama (BACKFILL), baru pasang constraint NOT NULL.',
					'Klik kartu migrasi di bawah sesuai urutan aman.',
					'Klik "Verify Migration".'
				],
				hint: 'Urutan aman: ADD COLUMN nullable -> BACKFILL data -> SET NOT NULL.',
				timeLimit: 45,
				baseXp: 600,
				verifyButtonLabel: 'Verify Migration',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Expand Schema', placeholder: 'Klik langkah migrasi 1' },
					{ stepNumber: 2, title: '2. Backfill Rows', placeholder: 'Klik langkah migrasi 2' },
					{ stepNumber: 3, title: '3. Lock Constraint', placeholder: 'Klik langkah migrasi 3' }
				],
				pipelineCards: [
					{ id: 'mg-notnull', label: 'ALTER COLUMN rank SET NOT NULL;' },
					{ id: 'mg-add', label: 'ALTER TABLE users ADD rank TEXT;' },
					{ id: 'mg-fill', label: "UPDATE users SET rank = 'ROOKIE';" }
				],
				correctOrder: ['mg-add', 'mg-fill', 'mg-notnull']
			},
			{
				id: 'be-10',
				trackId: 'backend',
				order: 10,
				fileName: 'Node_10_FINAL_BOSS_Core_API_Release.map',
				codeLabel: '10 / FINAL BOSS',
				title: 'Master Core API Release',
				category: 'Production Backend Launch',
				isBoss: true,
				puzzleType: 'pipeline-order',
				objective:
					'FINAL BOSS: Jalankan uji integrasi, migrasi skema, dan reload cluster API tanpa memutus koneksi aktif!',
				howToPlay: [
					'Jalankan integration test dulu, deploy migrasi DB, lalu reload worker PM2.',
					'Klik kartu di bawah secara berurutan.',
					'Tekan "Release & Crack Egg" untuk menamatkan jalur Backend!'
				],
				hint: 'Urutan rilis backend: npm run test:api -> prisma migrate deploy -> pm2 reload api.',
				timeLimit: 45,
				baseXp: 1000,
				verifyButtonLabel: 'Release & Crack Egg',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Integration Suite', placeholder: 'Klik perintah rilis 1' },
					{ stepNumber: 2, title: '2. Schema Migration', placeholder: 'Klik perintah rilis 2' },
					{ stepNumber: 3, title: '3. Graceful Reload', placeholder: 'Klik perintah rilis 3' }
				],
				pipelineCards: [
					{ id: 'be-reload', label: 'pm2 reload api-cluster' },
					{ id: 'be-test', label: 'npm run test:integration' },
					{ id: 'be-migrate', label: 'npx prisma migrate deploy' }
				],
				correctOrder: ['be-test', 'be-migrate', 'be-reload']
			}
		]
	},

	// ============================================================================
	// TRACK 3: DEVOPS MASTER (10 STATIONS — BOSS AT #05 & #10)
	// ============================================================================
	{
		id: 'devops',
		title: 'DevOps Master',
		subtitle: 'Containers, cloud & automation',
		lineBadge: 'DEVOPS LINE',
		description: '10 misi Docker, Load Balancer, Terraform, Canary CI/CD, Secret Vault, hingga Global Rollout!',
		stations: [
			{
				id: 'do-1',
				trackId: 'devops',
				order: 1,
				fileName: 'Node_01_Dockerfile.map',
				codeLabel: '01 / START',
				title: 'Dockerfile Blueprint',
				category: 'Container Packaging',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun instruksi Dockerfile dengan urutan layer yang benar untuk membangun container Node.js!',
				howToPlay: [
					'Tentukan base image dulu (FROM), salin kode (COPY), lalu jalankan server (CMD).',
					'Klik kartu instruksi di bawah untuk mengisi Slot 1 sampai 3.',
					'Klik "Build Image" untuk memverifikasi.'
				],
				hint: 'Urutan Dockerfile: FROM node:20-alpine -> COPY . /app -> CMD ["node", "server.js"]',
				timeLimit: 40,
				baseXp: 300,
				verifyButtonLabel: 'Build Image',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Base Image', placeholder: 'Klik layer Dockerfile 1' },
					{ stepNumber: 2, title: '2. App Source', placeholder: 'Klik layer Dockerfile 2' },
					{ stepNumber: 3, title: '3. Entry Command', placeholder: 'Klik layer Dockerfile 3' }
				],
				pipelineCards: [
					{ id: 'dk-cmd', label: 'CMD ["node", "server.js"]' },
					{ id: 'dk-from', label: 'FROM node:20-alpine' },
					{ id: 'dk-copy', label: 'COPY . /app' }
				],
				correctOrder: ['dk-from', 'dk-copy', 'dk-cmd']
			},
			{
				id: 'do-2',
				trackId: 'devops',
				order: 2,
				fileName: 'Node_02_Load_Balancer.map',
				codeLabel: '02 / STATION',
				title: 'Load Balancer Probes',
				category: 'Cluster Health & Traffic',
				isBoss: false,
				puzzleType: 'http-gate',
				objective:
					'Klasifikasikan 3 sinyal pemeriksaan kesehatan container (health check) dari reverse proxy!',
				howToPlay: [
					'Baca laporan status pod pada kotak hitam di atas.',
					'Klik status HTTP yang tepat (200 Healthy, 502 Bad Gateway, atau 503 Unavailable).',
					'Selesaikan 3 pengecekan untuk lanjut ke Stasiun #03!'
				],
				hint: '200 = pod sehat, 502 = upstream error, 503 = server penuh/maintenance.',
				timeLimit: 45,
				baseXp: 350,
				verifyButtonLabel: 'Selesaikan Semua Paket di Atas',
				httpGates: [
					{ code: '200', label: '200 Healthy', desc: 'Pod merespons normal' },
					{ code: '502', label: '502 Bad Gateway', desc: 'Respons upstream korup' },
					{ code: '503', label: '503 Unavailable', desc: 'Kapasitas cluster penuh' }
				],
				httpScenarios: [
					{
						id: 'do2-s1',
						prompt: 'Container pod merespons heartbeat /healthz dengan normal!',
						endpoint: 'GET /healthz',
						correctCode: '200'
					},
					{
						id: 'do2-s2',
						prompt: 'Nginx menerima respons korup dari upstream service!',
						endpoint: 'PROXY -> upstream:3000',
						correctCode: '502'
					},
					{
						id: 'do2-s3',
						prompt: 'Cluster sedang rolling-update dan kapasitas penuh!',
						endpoint: 'GET /api/status',
						correctCode: '503'
					}
				]
			},
			{
				id: 'do-3',
				trackId: 'devops',
				order: 3,
				fileName: 'Node_03_Pod_Orchestrator.map',
				codeLabel: '03 / STATION',
				title: 'Pod Mesh Orchestrator',
				category: 'Container Placement',
				isBoss: false,
				puzzleType: 'flexbox-align',
				objective:
					'Jadwalkan Egg Pod ke zona ketersediaan utama di pojok kanan atas!',
				howToPlay: [
					'Atur justify-content dan align-items hingga EGG_POD masuk ke TARGET ZONE.',
					'Target berada di pojok kanan atas.',
					'Klik "Apply Manifest" setelah posisi tepat.'
				],
				hint: 'Set justify-content: flex-end dan align-items: flex-start.',
				timeLimit: 40,
				baseXp: 400,
				verifyButtonLabel: 'Apply Manifest',
				flexboxConfig: {
					initialJustify: 'flex-start',
					initialAlign: 'flex-end',
					targetJustify: 'flex-end',
					targetAlign: 'flex-start',
					itemLabel: 'EGG_POD',
					itemIcon: 'gear-fill'
				}
			},
			{
				id: 'do-4',
				trackId: 'devops',
				order: 4,
				fileName: 'Node_04_Terraform_IaC.map',
				codeLabel: '04 / STATION',
				title: 'Terraform Infra Provisioning',
				category: 'Infrastructure as Code',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun alur kerja Terraform untuk menyiapkan jaringan VPC dan server cloud secara deklaratif!',
				howToPlay: [
					'Inisialisasi provider dulu (init), pratinjau perubahan (plan), lalu terapkan ke cloud (apply).',
					'Klik kartu perintah Terraform di bawah secara berurutan.',
					'Klik "Provision Cloud".'
				],
				hint: 'Urutan Terraform: terraform init -> terraform plan -> terraform apply.',
				timeLimit: 45,
				baseXp: 450,
				verifyButtonLabel: 'Provision Cloud',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Provider Setup', placeholder: 'Klik perintah IaC 1' },
					{ stepNumber: 2, title: '2. Execution Diff', placeholder: 'Klik perintah IaC 2' },
					{ stepNumber: 3, title: '3. Apply Resources', placeholder: 'Klik perintah IaC 3' }
				],
				pipelineCards: [
					{ id: 'tf-apply', label: 'terraform apply -auto-approve' },
					{ id: 'tf-init', label: 'terraform init' },
					{ id: 'tf-plan', label: 'terraform plan -out=tfplan' }
				],
				correctOrder: ['tf-init', 'tf-plan', 'tf-apply']
			},
			{
				id: 'do-5',
				trackId: 'devops',
				order: 5,
				fileName: 'Node_05_MIDBOSS_CICD_Canary.map',
				codeLabel: '05 / MID-BOSS',
				title: 'MID-BOSS: CI/CD Canary Pipeline',
				category: 'Automated Delivery Pipeline',
				isBoss: true,
				puzzleType: 'pipeline-order',
				objective:
					'MID-BOSS ACT I: Otomatiskan pengujian, publikasi container image, dan restart deployment cluster!',
				howToPlay: [
					'Jalankan unit test dulu, push image ke registry, lalu restart deployment Kubernetes.',
					'Klik kartu tahap CI/CD di bawah sesuai urutan.',
					'Klik "Trigger Canary" untuk membuka Babak II!'
				],
				hint: 'Urutan CI/CD: npx vitest run -> docker push ... -> kubectl rollout restart ...',
				timeLimit: 45,
				baseXp: 700,
				verifyButtonLabel: 'Trigger Canary',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. CI Test Gate', placeholder: 'Klik tahap CI/CD 1' },
					{ stepNumber: 2, title: '2. Registry Push', placeholder: 'Klik tahap CI/CD 2' },
					{ stepNumber: 3, title: '3. Cluster Rollout', placeholder: 'Klik tahap CI/CD 3' }
				],
				pipelineCards: [
					{ id: 'ci-rollout', label: 'kubectl rollout restart deploy/egg' },
					{ id: 'ci-test', label: 'npx vitest run' },
					{ id: 'ci-push', label: 'docker push wiraxp/egg:v1' }
				],
				correctOrder: ['ci-test', 'ci-push', 'ci-rollout']
			},
			{
				id: 'do-6',
				trackId: 'devops',
				order: 6,
				fileName: 'Node_06_TLS_Ingress_Gateway.map',
				codeLabel: '06 / STATION',
				title: 'TLS & Reverse Proxy Routing',
				category: 'Edge Network & SSL',
				isBoss: false,
				puzzleType: 'http-gate',
				objective:
					'Tangani 3 skenario lalu lintas jaringan pada Edge Ingress Gateway & sertifikat TLS!',
				howToPlay: [
					'Baca log koneksi Ingress pada kotak hitam.',
					'Pilih status respons yang tepat (200 TLS Handshake OK, 301 Redirect HTTPS, atau 504 Gateway Timeout).',
					'Selesaikan 3 skenario untuk membuka Stasiun #07!'
				],
				hint: '200 = SSL aktif, 301 = alihkan HTTP ke HTTPS permanen, 504 = backend terlalu lambat merespons.',
				timeLimit: 45,
				baseXp: 500,
				verifyButtonLabel: 'Selesaikan Semua Paket di Atas',
				httpGates: [
					{ code: '200', label: '200 TLS Verified', desc: 'Sertifikat SSL valid & aman' },
					{ code: '301', label: '301 Force HTTPS', desc: 'Redirect permanen port 80 -> 443' },
					{ code: '504', label: '504 Gateway Timeout', desc: 'Upstream melewati batas waktu' }
				],
				httpScenarios: [
					{
						id: 'do6-s1',
						prompt: 'Koneksi HTTPS terenkripsi TLS 1.3 berhasil tersambung!',
						endpoint: 'GET https://wiraxp.app/',
						correctCode: '200'
					},
					{
						id: 'do6-s2',
						prompt: 'Pengunjung membuka http:// tidak aman dan dialihkan ke https://!',
						endpoint: 'GET http://wiraxp.app/',
						correctCode: '301'
					},
					{
						id: 'do6-s3',
						prompt: 'Worker report tidak merespons Ingress dalam 30 detik!',
						endpoint: 'PROXY -> report-svc:8080',
						correctCode: '504'
					}
				]
			},
			{
				id: 'do-7',
				trackId: 'devops',
				order: 7,
				fileName: 'Node_07_Secret_Vault_Injection.map',
				codeLabel: '07 / STATION',
				title: 'Secret Vault Injection',
				category: 'Zero-Trust Key Management',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Suntikkan kredensial rahasia ke Kubernetes tanpa menuliskan password di dalam repositori Git!',
				howToPlay: [
					'Autentikasi ke Vault dulu, ambil rahasia API key, lalu buat Kubernetes Secret.',
					'Klik kartu perintah di bawah secara berurutan.',
					'Klik "Inject Secrets".'
				],
				hint: 'Urutan: vault login -> vault kv get -> kubectl create secret.',
				timeLimit: 45,
				baseXp: 550,
				verifyButtonLabel: 'Inject Secrets',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. OIDC Auth', placeholder: 'Klik langkah vault 1' },
					{ stepNumber: 2, title: '2. Fetch Secret', placeholder: 'Klik langkah vault 2' },
					{ stepNumber: 3, title: '3. Bind K8s Secret', placeholder: 'Klik langkah vault 3' }
				],
				pipelineCards: [
					{ id: 'vt-k8s', label: 'kubectl create secret generic egg-env' },
					{ id: 'vt-login', label: 'vault login -method=oidc' },
					{ id: 'vt-get', label: 'vault kv get secret/prod/egg' }
				],
				correctOrder: ['vt-login', 'vt-get', 'vt-k8s']
			},
			{
				id: 'do-8',
				trackId: 'devops',
				order: 8,
				fileName: 'Node_08_Multi_Region_Failover.map',
				codeLabel: '08 / STATION',
				title: 'Multi-Region Failover Core',
				category: 'High Availability Topology',
				isBoss: false,
				puzzleType: 'flexbox-align',
				objective:
					'Arahkan pusat kendali failover ke titik pusat hub (tengah-tengah) agar latensi antar wilayah seimbang!',
				howToPlay: [
					'Atur justify-content dan align-items hingga CORE_HUB masuk tepat ke tengah TARGET ZONE.',
					'Klik "Lock Failover Hub".'
				],
				hint: 'Set justify-content: center dan align-items: center.',
				timeLimit: 40,
				baseXp: 560,
				verifyButtonLabel: 'Lock Failover Hub',
				flexboxConfig: {
					initialJustify: 'flex-end',
					initialAlign: 'flex-end',
					targetJustify: 'center',
					targetAlign: 'center',
					itemLabel: 'CORE_HUB',
					itemIcon: 'globe'
				}
			},
			{
				id: 'do-9',
				trackId: 'devops',
				order: 9,
				fileName: 'Node_09_Observability_Triage.map',
				codeLabel: '09 / STATION',
				title: 'Observability & Incident Triage',
				category: 'SRE Monitoring & Auto-Scaling',
				isBoss: false,
				puzzleType: 'pipeline-order',
				objective:
					'Susun prosedur Site Reliability Engineering (SRE) saat lonjakan trafik mendadak terdeteksi!',
				howToPlay: [
					'Tangkap alert metrik dulu, lacak bottleneck via distributed tracing, lalu naikkan jumlah replika.',
					'Klik kartu tindakan SRE di bawah secara berurutan.',
					'Klik "Resolve Incident".'
				],
				hint: 'Urutan SRE: PROMETHEUS_ALERT -> TRACE_BOTTLENECK -> AUTOSCALE_REPLICAS.',
				timeLimit: 45,
				baseXp: 600,
				verifyButtonLabel: 'Resolve Incident',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Metric Alerting', placeholder: 'Klik langkah SRE 1' },
					{ stepNumber: 2, title: '2. Distributed Trace', placeholder: 'Klik langkah SRE 2' },
					{ stepNumber: 3, title: '3. Horizontal Scale', placeholder: 'Klik langkah SRE 3' }
				],
				pipelineCards: [
					{ id: 'sre-scale', label: 'kubectl scale deploy/egg --replicas=6' },
					{ id: 'sre-alert', label: 'PROMETHEUS_CPU_HIGH_ALERT' },
					{ id: 'sre-trace', label: 'JAEGER_TRACE_SLOW_SPAN' }
				],
				correctOrder: ['sre-alert', 'sre-trace', 'sre-scale']
			},
			{
				id: 'do-10',
				trackId: 'devops',
				order: 10,
				fileName: 'Node_10_FINAL_BOSS_Global_Cloud_Launch.map',
				codeLabel: '10 / FINAL BOSS',
				title: 'Global Cloud Egg Launch',
				category: 'Atomic Helm Release & Smoke Test',
				isBoss: true,
				puzzleType: 'pipeline-order',
				objective:
					'FINAL BOSS: Pindai kerentanan image, jalankan Helm atomic upgrade, dan verifikasi smoke test produksi!',
				howToPlay: [
					'Scan keamanan container dulu (trivy), deploy via Helm atomic, lalu uji endpoint live (curl).',
					'Klik kartu di bawah secara berurutan.',
					'Tekan "Launch & Crack Egg" untuk menamatkan jalur DevOps!'
				],
				hint: 'Urutan rilis cloud: trivy image -> helm upgrade --atomic -> curl -f /health.',
				timeLimit: 45,
				baseXp: 1050,
				verifyButtonLabel: 'Launch & Crack Egg',
				pipelineSlots: [
					{ stepNumber: 1, title: '1. Security Scan', placeholder: 'Klik langkah final 1' },
					{ stepNumber: 2, title: '2. Atomic Helm Release', placeholder: 'Klik langkah final 2' },
					{ stepNumber: 3, title: '3. Live Smoke Check', placeholder: 'Klik langkah final 3' }
				],
				pipelineCards: [
					{ id: 'do-smoke', label: 'curl -f https://wiraxp.app/health' },
					{ id: 'do-scan', label: 'trivy image --exit-code 1 wiraxp/egg' },
					{ id: 'do-helm', label: 'helm upgrade --atomic egg-prod ./chart' }
				],
				correctOrder: ['do-scan', 'do-helm', 'do-smoke']
			}
		]
	}
];

export function getCareerTracks(locale: Locale = 'en'): CareerTrack[] {
	return localizeCareerTracks(CAREER_TRACKS, locale);
}

export function getTrackById(trackId: TrackId, locale: Locale = 'en'): CareerTrack {
	const tracks = getCareerTracks(locale);
	return tracks.find((t) => t.id === trackId) ?? tracks[0];
}

export function getStationStatus(
	station: StationNode,
	trackStations: StationNode[],
	completedStations: Record<string, StationCompletion>
): StationStatus {
	if (completedStations[station.id]) {
		return 'mastered';
	}
	if (station.order === 1) {
		return 'active';
	}
	const prevStation = trackStations.find((s) => s.order === station.order - 1);
	if (prevStation && completedStations[prevStation.id]) {
		return 'active';
	}
	return 'locked';
}

export function getActiveStationForTrack(
	track: CareerTrack,
	completedStations: Record<string, StationCompletion>
): StationNode {
	const active = track.stations.find(
		(s) => getStationStatus(s, track.stations, completedStations) === 'active'
	);
	return active ?? track.stations[track.stations.length - 1];
}

export function validatePipelineOrder(
	placedCardIds: Array<string | null>,
	correctOrder: string[],
	locale: Locale = 'en'
): { isValid: boolean; correctCount: number; message: string } {
	if (placedCardIds.some((id) => !id)) {
		return {
			isValid: false,
			correctCount: placedCardIds.filter((id, idx) => id === correctOrder[idx]).length,
			message:
				locale === 'id'
					? 'Lengkapi seluruh 3 slot pipeline di atas terlebih dahulu!'
					: 'Fill all 3 pipeline slots above first!'
		};
	}

	let correctCount = 0;
	for (let i = 0; i < correctOrder.length; i++) {
		if (placedCardIds[i] === correctOrder[i]) {
			correctCount++;
		}
	}

	if (correctCount === correctOrder.length) {
		return {
			isValid: true,
			correctCount,
			message:
				locale === 'id'
					? 'Urutan pipeline terverifikasi! Siap untuk deploy.'
					: 'Pipeline sequence verified! Ready to deploy.'
		};
	}

	return {
		isValid: false,
		correctCount,
		message:
			locale === 'id'
				? `${correctCount}/${correctOrder.length} urutan tepat. Klik "Hapus" pada slot yang salah lalu susun ulang!`
				: `${correctCount}/${correctOrder.length} in the right order. Click "Remove" on the wrong slot and rearrange!`
	};
}

export function validateFlexboxAlignment(
	currentJustify: string,
	currentAlign: string,
	config: FlexboxConfig,
	locale: Locale = 'en'
): { isValid: boolean; message: string } {
	const isValid =
		currentJustify === config.targetJustify && currentAlign === config.targetAlign;

	return {
		isValid,
		message: isValid
			? locale === 'id'
				? 'Koordinat target terkunci! Container sejajar.'
				: 'Target coordinates locked! Container aligned.'
			: locale === 'id'
				? `Peti belum masuk ke ZONA TARGET (Butuh justify: ${config.targetJustify}, align: ${config.targetAlign}).`
				: `Item is not in the TARGET ZONE yet (Need justify: ${config.targetJustify}, align: ${config.targetAlign}).`
	};
}

export function calculateStarsAndXp(
	timeRemaining: number,
	timeLimit: number,
	hintsUsed: number,
	baseXp: number
): { stars: 1 | 2 | 3; xpEarned: number; arcadeScore: number; rank: 'S' | 'A' | 'B' } {
	const ratio = timeLimit > 0 ? timeRemaining / timeLimit : 0;

	let stars: 1 | 2 | 3 = 1;
	if (hintsUsed === 0 && ratio >= 0.4) {
		stars = 3;
	} else if (hintsUsed <= 1 && ratio >= 0.15) {
		stars = 2;
	}

	const speedBonus = Math.max(0, Math.round(timeRemaining * 10));
	const starMultiplier = stars === 3 ? 1.25 : stars === 2 ? 1.1 : 1.0;
	const xpEarned = Math.round((baseXp + speedBonus) * starMultiplier);
	const arcadeScore = Math.max(100, baseXp * 2 + speedBonus * 2 - hintsUsed * 150);
	const rank: 'S' | 'A' | 'B' = stars === 3 ? 'S' : stars === 2 ? 'A' : 'B';

	return { stars, xpEarned, arcadeScore, rank };
}

export function getTotalStars(completedStations: Record<string, StationCompletion>): number {
	return Object.values(completedStations).reduce((sum, item) => sum + item.stars, 0);
}

export function getMaxPossibleStars(): number {
	return CAREER_TRACKS.reduce((sum, track) => sum + track.stations.length * 3, 0);
}

export function getDeveloperRank(
	totalXp: number,
	totalStars: number,
	locale: Locale = 'en'
): string {
	if (locale === 'id') {
		if (totalStars >= 75 || totalXp >= 16000) return 'Arsitek Telur Agung';
		if (totalStars >= 45 || totalXp >= 9000) return 'Principal Systems Engineer';
		if (totalStars >= 20 || totalXp >= 4000) return 'Senior Stack Builder';
		if (totalStars >= 6 || totalXp >= 1000) return 'Junior Architect';
		return 'Petualang Frontend';
	}
	if (totalStars >= 75 || totalXp >= 16000) return 'Grand Egg Architect';
	if (totalStars >= 45 || totalXp >= 9000) return 'Principal Systems Engineer';
	if (totalStars >= 20 || totalXp >= 4000) return 'Senior Stack Builder';
	if (totalStars >= 6 || totalXp >= 1000) return 'Junior Architect';
	return 'Frontend Adventurer';
}

// --------------------------------------------------------------------------------
// [PERSIAPAN BACKEND EXPRESS.JS - ARCADE SCORE SUBMITTER]
// --------------------------------------------------------------------------------
export interface SubmitRoadmapScorePayload {
	playerName: string;
	appId: 'roadmap-quest';
	stationId: string;
	score: number;
	xpEarned: number;
	stars: 1 | 2 | 3;
	timeSeconds: number;
}

export async function submitScoreToBackend(payload: SubmitRoadmapScorePayload): Promise<boolean> {
	try {
		const res = await fetch('/api/scores/submit', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				...payload,
				metrics: {
					stars: payload.stars,
					xpEarned: payload.xpEarned
				}
			})
		});
		if (!res.ok) {
			console.error('Gagal mengirim skor RoadmapQuest:', res.status);
			return false;
		}
		return true;
	} catch (error) {
		console.error('Score submission error:', error);
		return false;
	}
}