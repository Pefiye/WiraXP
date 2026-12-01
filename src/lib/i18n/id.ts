import type { TranslationSchema } from './types';

export const id: TranslationSchema = {
	os: {
		start: 'Mulai',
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
		wldnzQuote: 'Untuk seluruh rekan mahasiswa baru, siswa/i, maupun siapa saja yang baru mulai belajar informatika—semoga WiraXP bisa bantu kalian memahami hal-hal basic seputar informatika. Terima kasih!',
		pefiyeQuote: 'Tujuan WiraXP adalah membantu orang memahami gambaran umum pemrograman melalui program-program yang seru dan interaktif.',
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
		tutorialText: 'Tarik (atau ketuk) Order Receipt hijau ke dalam AI Core!',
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
		nextBtn: 'Lanjut'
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
				objective: 'Hubungkan Switch A dan Switch B ke gerbang AND, lalu tarik 1 kabel dari output AND ke Secret Vault Lock agar terbuka saat kedua sakelar ON (1).'
			},
			2: {
				title: 'Emergency Route (OR Gate)',
				objective: 'Bangun jalur alarm darurat menggunakan gerbang OR agar Secret Vault terbuka jika SALAH SATU sensor (Switch A atau Switch B) aktif (1).'
			},
			3: {
				title: 'The Signal Inverter (NOT Gate)',
				objective: 'Balikkan sinyal sensor alarm (Switch B) menggunakan gerbang NOT sehingga brankas terbuka saat sensor trigger bernilai 0.'
			},
			4: {
				title: 'Dual Security Key (XOR Gate)',
				objective: 'Rangkai kunci keamanan eksklusif menggunakan gerbang XOR agar brankas terbuka HANYA jika Switch A dan Switch B memiliki status BERBEDA (1 dan 0).'
			},
			5: {
				title: 'Combo Lock Primer (XOR + AND)',
				objective: 'Gabungkan gerbang XOR dan AND: Switch A dan B harus BERBEDA (A ⊕ B), DAN Master Override Switch C harus aktif (1)!'
			},
			6: {
				title: 'The NAND Gate (Empty Board)',
				objective: 'Kanvas kini kosong! Ambil gerbang NAND dari Toolbox di kiri dan rangkai agar brankas terkunci (0) HANYA jika Switch A dan B keduanya bernilai 1.'
			},
			7: {
				title: 'The NOR Gate (Zero-State Lock)',
				objective: 'Ambil gerbang NOR dari Toolbox dan rangkai agar brankas terbuka (1) HANYA ketika kedua sakelar (Switch A dan Switch B) dalam posisi OFF (0).'
			},
			8: {
				title: '3-Way Security Interlock',
				objective: 'Brankas membutuhkan otorisasi 3 kunci sekaligus! Rangkai dua gerbang AND secara berantai agar brankas terbuka hanya jika Switch A, B, dan C semuanya ON (1).'
			},
			9: {
				title: 'The Equality Key (XNOR Gate)',
				objective: 'Gunakan gerbang XNOR untuk mendeteksi kesamaan sinyal: brankas terbuka (1) apabila Switch A dan Switch B memiliki nilai yang SAMA (0-0 atau 1-1).'
			},
			10: {
				title: 'Override Protocol',
				objective: 'Kunci Utama (Switch A) wajib aktif (1), disertai minimal salah satu dari kunci cadangan (Switch B atau Switch C).'
			},
			11: {
				title: 'De Morgan',
				objective: 'Bangun logika yang identik dengan gerbang NAND (¬(A · B)) TANPA memakai gerbang NAND! Gunakan Hukum De Morgan: balikkan A dan B dengan NOT, lalu gabungkan dengan OR.'
			},
			12: {
				title: 'Majority Vote System',
				objective: 'Brankas dewan keamanan terbuka jika MAYORITAS (minimal 2 dari 3) sakelar A, B, dan C bernilai ON (1).'
			},
			13: {
				title: 'Odd Parity Checker',
				objective: 'Rangkai detektor paritas ganjil: brankas terbuka HANYA jika jumlah sakelar yang menyala (1) berjumlah GANJIL (1 sakelar atau 3 sakelar).'
			},
			14: {
				title: 'The Implication Rule (A → B)',
				objective: 'Terapkan aturan logika implikasi "JIKA A aktif (1), MAKA B wajib aktif (1)". Brankas hanya terkunci (0) jika A=1 tetapi B=0.'
			},
			15: {
				title: 'MID-BOSS: 2-to-1 Data Selector',
				objective: 'Bangun sirkuit Multiplexer (MUX)! Switch C bertindak sebagai pemilih jalur: jika C=0 maka Vault mengikuti Switch A; jika C=1 maka Vault mengikuti Switch B.'
			},
			16: {
				title: '4-Way Sector Access',
				objective: 'Brankas terbuka jika Sektor Utara (Switch A & B) keduanya aktif, ATAU Sektor Selatan (Switch C & D) keduanya aktif.'
			},
			17: {
				title: 'The Traitor Switch',
				objective: 'Ketiga agen (Switch A, B, dan C) harus aktif (1), TETAPI Switch D (sabotase) wajib dalam kondisi mati (0)!'
			},
			18: {
				title: 'Even Parity Lock (4-Bit)',
				objective: 'Kunci paritas genap 4-bit: brankas terbuka (1) apabila jumlah sakelar yang menyala (1) dari A, B, C, D berjumlah GENAP (0, 2, atau 4 sakelar).'
			},
			19: {
				title: 'The Magnitude Comparator (A > B)',
				objective: 'Bangun komparator biner 1-bit: brankas terbuka HANYA jika nilai Switch A lebih besar daripada Switch B (A = 1 dan B = 0).'
			},
			20: {
				title: 'FINAL BOSS: Master Egg Cipher',
				objective: 'Ujian terakhir Chief Architect! Bobol Master Egg Cipher dengan syarat: pasangan (A ≠ B) DAN pasangan (C ≠ D) DAN Master Key E wajib aktif (1)!'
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
		toolbar: {
			archive: 'Arsip',
			puzzleMode: 'Mode Puzzle',
			freeplaySandbox: 'Sandbox Bebas',
			run: 'JALANKAN',
			pause: 'JEDA',
			resetWires: 'RESET KABEL',
			clear: 'Hapus',
			voltageActive: '5.0V AKTIF',
			voltageStandby: '5.0V SIAGA',
			handbookTooltip: 'Buka Buku Panduan Gerbang Logika 101'
		},
		vaultSolved: {
			title: 'Eksperimen Selesai - Brankas Terbobol!',
			ribbon: 'MISI SELESAI • BRANKAS TERBUKA',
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
				briefing: 'Sindikat penyelundup menyisipkan nomor seri palsu. Isolasi hanya kode telur asli yang diawali "EGG-" diikuti tepat 4 angka.'
			},
			2: {
				title: 'Menyaring Email Pelaku',
				briefing: 'Saring seluruh email internal berakhiran @horizon.ac.id dari log komunikasi.'
			},
			3: {
				title: 'Menemukan IP Penyerang',
				briefing: 'Ekstrak seluruh alamat IPv4 valid (empat blok angka 1–3 digit yang dipisahkan titik).'
			},
			4: {
				title: 'Payload Token Berbahaya',
				briefing: 'Amankan token valid yang diawali "#TOKEN_", diikuti 8 karakter kapital/angka, lalu "!".'
			},
			5: {
				title: 'Crack The Master Egg Vault',
				briefing: 'Tangkap kunci berformat "VAULT-", 3 huruf kapital divisi, tanda hubung, dan 4 digit PIN.'
			},
			6: {
				title: 'Time Log Anomaly',
				briefing: 'Cari format waktu spesifik HH:MM:SS yang tercatat dalam log aktivitas malam hari.'
			},
			7: {
				title: 'The Burner Phone',
				briefing: 'Lacak nomor telepon internasional yang diawali +62 diikuti 9 hingga 13 digit angka.'
			},
			8: {
				title: 'Underground Hashtags',
				briefing: 'Amankan semua hashtag rahasia yang diawali # diikuti huruf, angka, atau underscore saja.'
			},
			9: {
				title: 'Fugitive License Plate',
				briefing: 'Temukan nomor plat mobil area Jakarta (awalan B) yang memuat spasi, 1-4 angka, spasi, dan akhiran 1-3 huruf.'
			},
			10: {
				title: 'Hidden Hex Colors',
				briefing: 'Hacker menyisipkan pesan di CSS. Tangkap kode warna heksadesimal (# diikuti tepat 3 atau 6 huruf a-f/A-F atau angka).'
			},
			11: {
				title: 'Phishing Links',
				briefing: 'Saring URL yang mencurigakan (http atau https, domain alfanumerik, dan akhiran minimal 2 huruf).'
			},
			12: {
				title: 'Leaked ID Cards',
				briefing: 'Cegah kebocoran NIK. Temukan deretan angka yang panjangnya tepat 16 digit yang berdiri sendiri.'
			},
			13: {
				title: 'Black Market Prices',
				briefing: 'Identifikasi nominal harga Rupiah yang berformat Rp diikuti angka dengan pemisah titik ribuan yang benar.'
			},
			14: {
				title: 'Tampered Dates',
				briefing: 'Temukan tanggal valid dengan format YYYY-MM-DD. Pastikan bulan (01-12) dan hari (01-31) masuk akal.'
			},
			15: {
				title: 'Classified Documents',
				briefing: 'Cari nama file yang hanya terdiri dari huruf, angka, atau strip, lalu berakhiran ekstensi pdf, docx, atau xlsx.'
			},
			16: {
				title: 'Rogue GPS Cords',
				briefing: 'Amankan kordinat lintang dan bujur. Bisa mengandung minus (-), desimal, dan dipisahkan koma + spasi.'
			},
			17: {
				title: 'Spoofed MAC Address',
				briefing: 'Lacak alamat MAC perangkat pelaku. Formatnya 6 grup yang berisi 2 karakter heksadesimal dipisahkan titik dua atau strip.'
			},
			18: {
				title: 'The Strong Password',
				briefing: 'Cari kata sandi terenkripsi yang memiliki panjang minimal 8 karakter, serta PASTI mengandung huruf besar, angka, dan simbol (!@#$%^&*).'
			},
			19: {
				title: 'Web Scraper (HTML)',
				briefing: 'Cabut tautan HTML utuh yang ada di dalam tag <a href="..."> beserta teksnya.'
			},
			20: {
				title: "The EGG's Final Core",
				briefing: 'Ujian Akhir! Ekstrak Token Induk Base64 yang terdiri dari 12 hingga 24 karakter alfanumerik campuran dan WAJIB berakhiran "==".'
			}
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
			devXp: 'XP Pengembang:'
		}
	},
	wiraTunes: {
		guidebook: 'Buku Panduan',
		backToPlayer: 'Kembali ke Pemutar Musik',
		watchOnYouTube: 'Tonton di YouTube',
		prevTrack: 'Trek Sebelumnya',
		nextTrack: 'Trek Berikutnya',
		play: 'Putar',
		pause: 'Jeda',
		loadingTrack: 'Memuat trek...',
		audioOnlyDesc: 'WiraTunes.exe memutar lo-fi, audio ambient, podcast, dan video YouTube dalam mode suara di desktop retro Anda.',
		deckControlsTitle: 'Cara Menggunakan & Kontrol Deck',
		copyrightTitle: 'Catatan Hak Cipta & Sumber Audio',
		copyrightDesc: 'Seluruh audio diputar melalui YouTube Iframe Player API resmi. Hak cipta tetap milik kreator asli di YouTube.'
	}
};
