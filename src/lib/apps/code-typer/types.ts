export const CODE_TYPER_LANGUAGES = ['JavaScript', 'Python', 'C++', 'SQL', 'HTML/CSS'] as const;
export type CodeTyperLanguage = (typeof CODE_TYPER_LANGUAGES)[number];

export const CODE_TYPER_DIFFICULTIES = ['Novice', 'Intermediate', 'Hardcore'] as const;
export type CodeTyperDifficulty = (typeof CODE_TYPER_DIFFICULTIES)[number];

export const CODE_TYPER_MODES = ['30s Sprint', '60s Sprint', 'Survival'] as const;
export type CodeTyperMode = (typeof CODE_TYPER_MODES)[number];

export type CodeTyperPhase = 'idle' | 'running' | 'finished';

export interface CodeTyperSnippet {
	id: string;
	language: CodeTyperLanguage;
	difficulty: CodeTyperDifficulty;
	code: string;
	/** Concise "Code Breakdown" explaining what the typed snippet actually does. */
	breakdown: string;
}

export interface CodeTyperConfig {
	language: CodeTyperLanguage;
	difficulty: CodeTyperDifficulty;
	mode: CodeTyperMode;
}

export interface CodeTyperRunStats {
	correctChars: number;
	typedChars: number;
	typos: number;
	streak: number;
	maxStreak: number;
	elapsedMs: number;
	wpm: number;
	accuracy: number;
}

export interface CodeTyperRunResult extends CodeTyperRunStats {
	completed: boolean;
	finishedReason: 'timer' | 'completed' | 'health' | 'manual';
	score: number;
	xpEarned: number;
}

export interface CodeTyperBestRecord {
	bestWpm: number;
	bestAccuracy: number;
	bestScore: number;
	runs: number;
}

export type CodeTyperStatsMap = Partial<Record<string, CodeTyperBestRecord>>;

export interface CodeTyperPersistedStats {
	version: 1;
	bests: CodeTyperStatsMap;
	totalXp: number;
	totalRuns: number;
	leaderboardName: string;
	leaderboardEntries: CodeTyperLeaderboardEntry[];
}

export interface CodeTyperLeaderboardEntry {
	name: string;
	wpm: number;
	accuracy: number;
	score: number;
	language: CodeTyperLanguage;
	difficulty: CodeTyperDifficulty;
	mode: CodeTyperMode;
	timestamp: number;
}

export const CODE_TYPER_STATS_KEY = 'codeTyperStats';

export const MODE_DURATION_MS: Record<Exclude<CodeTyperMode, 'Survival'>, number> = {
	'30s Sprint': 30_000,
	'60s Sprint': 60_000
};

export const SURVIVAL_MAX_HEALTH = 100;
export const SURVIVAL_TYPO_DAMAGE = 8;
export const SURVIVAL_RECOVER_ON_CORRECT = 1;

export const DEFAULT_CODE_TYPER_CONFIG: CodeTyperConfig = {
	language: 'JavaScript',
	difficulty: 'Novice',
	mode: '30s Sprint'
};
