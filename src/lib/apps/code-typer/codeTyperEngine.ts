import { pickSnippet } from './snippets';
import {
	CODE_TYPER_STATS_KEY,
	DEFAULT_CODE_TYPER_CONFIG,
	MODE_DURATION_MS,
	SURVIVAL_MAX_HEALTH,
	SURVIVAL_RECOVER_ON_CORRECT,
	SURVIVAL_TYPO_DAMAGE,
	type CodeTyperConfig,
	type CodeTyperLeaderboardEntry,
	type CodeTyperPersistedStats,
	type CodeTyperPhase,
	type CodeTyperRunResult,
	type CodeTyperRunStats,
	type CodeTyperSnippet
} from './types';

export interface CodeTyperState {
	config: CodeTyperConfig;
	phase: CodeTyperPhase;
	snippet: CodeTyperSnippet;
	target: string;
	typed: string;
	cursor: number;
	correctChars: number;
	typedChars: number;
	typos: number;
	streak: number;
	maxStreak: number;
	startedAtMs: number | null;
	elapsedMs: number;
	health: number;
	finishedReason: CodeTyperRunResult['finishedReason'] | null;
}

export interface TypeInputResult {
	state: CodeTyperState;
	accepted: boolean;
	isCorrect: boolean | null;
	completed: boolean;
}

const DIFFICULTY_MULTIPLIER: Record<CodeTyperConfig['difficulty'], number> = {
	Novice: 1,
	Intermediate: 1.25,
	Hardcore: 1.5
};

const MODE_MULTIPLIER: Record<CodeTyperConfig['mode'], number> = {
	'30s Sprint': 1,
	'60s Sprint': 1.15,
	Survival: 1.35
};

export function getModeDurationMs(mode: CodeTyperConfig['mode']): number | null {
	if (mode === 'Survival') return null;
	return MODE_DURATION_MS[mode];
}

export function createCodeTyperState(
	config: CodeTyperConfig = DEFAULT_CODE_TYPER_CONFIG,
	random: () => number = Math.random
): CodeTyperState {
	const snippet = pickSnippet(config.language, config.difficulty, random);
	return {
		config: { ...config },
		phase: 'idle',
		snippet,
		target: snippet.code,
		typed: '',
		cursor: 0,
		correctChars: 0,
		typedChars: 0,
		typos: 0,
		streak: 0,
		maxStreak: 0,
		startedAtMs: null,
		elapsedMs: 0,
		health: SURVIVAL_MAX_HEALTH,
		finishedReason: null
	};
}

export function startRun(state: CodeTyperState, nowMs: number): CodeTyperState {
	if (state.phase === 'running') return state;
	return {
		...state,
		phase: 'running',
		startedAtMs: state.startedAtMs ?? nowMs,
		finishedReason: null
	};
}

export function resetRun(
	state: CodeTyperState,
	random: () => number = Math.random,
	config: CodeTyperConfig = state.config
): CodeTyperState {
	return createCodeTyperState(config, random);
}

/**
 * WPM = (correctChars / 5) / minutesElapsed
 * Spec: "Real-time WPM ((correctChars / 5) / minutesElapsed) and Accuracy %."
 */
export function calculateWpm(correctChars: number, elapsedMs: number): number {
	const minutesElapsed = elapsedMs / 60_000;
	if (minutesElapsed <= 0) return 0;
	return Math.round(((correctChars / 5) / minutesElapsed) * 10) / 10;
}

/**
 * Accuracy % = correctChars / typedChars * 100
 */
export function calculateAccuracy(correctChars: number, typedChars: number): number {
	if (typedChars <= 0) return 100;
	return Math.round((correctChars / typedChars) * 1000) / 10;
}

export function getRunStats(state: CodeTyperState, nowMs: number = state.startedAtMs ?? 0): CodeTyperRunStats {
	const elapsedMs = getElapsedMs(state, nowMs);
	return {
		correctChars: state.correctChars,
		typedChars: state.typedChars,
		typos: state.typos,
		streak: state.streak,
		maxStreak: state.maxStreak,
		elapsedMs,
		wpm: calculateWpm(state.correctChars, elapsedMs),
		accuracy: calculateAccuracy(state.correctChars, state.typedChars)
	};
}

export function getElapsedMs(state: CodeTyperState, nowMs: number): number {
	if (state.startedAtMs === null) return state.elapsedMs;
	if (state.phase !== 'running') return state.elapsedMs;
	return Math.max(0, nowMs - state.startedAtMs);
}

export function getRemainingMs(state: CodeTyperState, nowMs: number): number | null {
	const duration = getModeDurationMs(state.config.mode);
	if (duration === null) return null;
	return Math.max(0, duration - getElapsedMs(state, nowMs));
}

export function isTimedOut(state: CodeTyperState, nowMs: number): boolean {
	const remaining = getRemainingMs(state, nowMs);
	return remaining !== null && remaining <= 0 && state.phase === 'running';
}

/**
 * Auto-handle leading spaces/tabs on Enter so users don't get stuck typing 8 spaces manually.
 * Returns the exact whitespace prefix from the next line in the target.
 */
export function getAutoIndent(target: string, cursor: number): string {
	if (cursor < 0 || cursor >= target.length) return '';
	if (target[cursor] !== '\n') return '';
	let i = cursor + 1;
	let indent = '';
	while (i < target.length) {
		const ch = target[i];
		if (ch === ' ' || ch === '\t') {
			indent += ch;
			i += 1;
		} else {
			break;
		}
	}
	return indent;
}

function finishState(
	state: CodeTyperState,
	reason: CodeTyperRunResult['finishedReason'],
	nowMs: number
): CodeTyperState {
	const elapsedMs = getElapsedMs(state, nowMs);
	return {
		...state,
		phase: 'finished',
		elapsedMs,
		finishedReason: reason
	};
}

export function tick(state: CodeTyperState, nowMs: number): CodeTyperState {
	if (state.phase !== 'running') return state;
	if (isTimedOut(state, nowMs)) {
		return finishState(state, 'timer', nowMs);
	}
	return {
		...state,
		elapsedMs: getElapsedMs(state, nowMs)
	};
}

export function applyChar(state: CodeTyperState, char: string, nowMs: number): TypeInputResult {
	if (state.phase === 'finished') {
		return { state, accepted: false, isCorrect: null, completed: false };
	}

	let next = state.phase === 'idle' ? startRun(state, nowMs) : state;
	next = tick(next, nowMs);
	if (next.phase === 'finished') {
		return { state: next, accepted: false, isCorrect: null, completed: true };
	}

	if (next.cursor >= next.target.length) {
		const finished = finishState(next, 'completed', nowMs);
		return { state: finished, accepted: false, isCorrect: null, completed: true };
	}

	const expected = next.target[next.cursor];
	const isCorrect = char === expected;
	let correctChars = next.correctChars;
	let typos = next.typos;
	let streak = next.streak;
	let maxStreak = next.maxStreak;
	let health = next.health;

	if (isCorrect) {
		correctChars += 1;
		streak += 1;
		if (streak > maxStreak) maxStreak = streak;
		if (next.config.mode === 'Survival') {
			health = Math.min(SURVIVAL_MAX_HEALTH, health + SURVIVAL_RECOVER_ON_CORRECT);
		}
	} else {
		typos += 1;
		streak = 0;
		if (next.config.mode === 'Survival') {
			health = Math.max(0, health - SURVIVAL_TYPO_DAMAGE);
		}
	}

	next = {
		...next,
		typed: next.typed + char,
		cursor: next.cursor + 1,
		correctChars,
		typedChars: next.typedChars + 1,
		typos,
		streak,
		maxStreak,
		health,
		elapsedMs: getElapsedMs(next, nowMs)
	};

	let completed = false;
	if (next.config.mode === 'Survival' && next.health <= 0) {
		next = finishState(next, 'health', nowMs);
		completed = true;
	} else if (next.cursor >= next.target.length) {
		next = finishState(next, 'completed', nowMs);
		completed = true;
	}

	return { state: next, accepted: true, isCorrect, completed };
}

export function handleTextInput(state: CodeTyperState, text: string, nowMs: number): TypeInputResult {
	let current = state;
	let accepted = false;
	let lastCorrect: boolean | null = null;
	let completed = false;

	for (const ch of text) {
		const res = applyChar(current, ch, nowMs);
		current = res.state;
		accepted = accepted || res.accepted;
		if (res.isCorrect !== null) lastCorrect = res.isCorrect;
		completed = completed || res.completed;
		if (current.phase === 'finished') break;

		// Auto-handle leading spaces/tabs on Enter so users don't get stuck typing 8 spaces manually.
		if (ch === '\n' && res.isCorrect) {
			const indent = getAutoIndent(current.target, current.cursor - 1);
			if (indent) {
				for (const indentCh of indent) {
					const indentRes = applyChar(current, indentCh, nowMs);
					current = indentRes.state;
					accepted = true;
					if (indentRes.isCorrect !== null) lastCorrect = indentRes.isCorrect;
					completed = completed || indentRes.completed;
					if (current.phase === 'finished') break;
				}
			}
		}
		if (current.phase === 'finished') break;
	}

	return { state: current, accepted, isCorrect: lastCorrect, completed };
}

export function backspace(state: CodeTyperState, nowMs: number): CodeTyperState {
	if (state.phase === 'finished' || state.cursor <= 0) return state;
	const next = state.phase === 'idle' ? startRun(state, nowMs) : state;
	const prevIndex = next.cursor - 1;
	const wasCorrect = next.target[prevIndex] === next.typed[prevIndex];
	return {
		...next,
		typed: next.typed.slice(0, -1),
		cursor: prevIndex,
		correctChars: wasCorrect ? Math.max(0, next.correctChars - 1) : next.correctChars,
		typedChars: Math.max(0, next.typedChars - 1),
		typos: wasCorrect ? next.typos : Math.max(0, next.typos - 1),
		streak: wasCorrect ? Math.max(0, next.streak - 1) : next.streak,
		elapsedMs: getElapsedMs(next, nowMs)
	};
}

export function finishRun(
	state: CodeTyperState,
	reason: CodeTyperRunResult['finishedReason'],
	nowMs: number
): CodeTyperRunResult {
	const finished = state.phase === 'finished' ? state : finishState(state, reason, nowMs);
	const stats = getRunStats(finished, nowMs);
	const score = calculateScore(stats, finished.config);
	const xpEarned = calculateXp(stats, finished.config, reason);
	return {
		...stats,
		completed: reason === 'completed' || finished.finishedReason === 'completed',
		finishedReason: finished.finishedReason ?? reason,
		score,
		xpEarned
	};
}

export function calculateScore(stats: CodeTyperRunStats, config: CodeTyperConfig): number {
	const base = stats.wpm * (stats.accuracy / 100) * 10;
	const multiplier = DIFFICULTY_MULTIPLIER[config.difficulty] * MODE_MULTIPLIER[config.mode];
	return Math.max(0, Math.round(base * multiplier));
}

export function calculateXp(
	stats: CodeTyperRunStats,
	config: CodeTyperConfig,
	finishedReason: CodeTyperRunResult['finishedReason']
): number {
	const completionBonus = finishedReason === 'completed' ? 25 : 0;
	const accuracyBonus = stats.accuracy >= 95 ? 15 : stats.accuracy >= 85 ? 5 : 0;
	const raw = stats.correctChars / 10 + completionBonus + accuracyBonus;
	const multiplier = DIFFICULTY_MULTIPLIER[config.difficulty] * MODE_MULTIPLIER[config.mode];
	return Math.max(0, Math.round(raw * multiplier));
}

export function getStatsKey(config: CodeTyperConfig): string {
	return `${config.language}::${config.difficulty}::${config.mode}`;
}

export function createDefaultPersistedStats(): CodeTyperPersistedStats {
	return {
		version: 1,
		bests: {},
		totalXp: 0,
		totalRuns: 0,
		leaderboardName: '',
		leaderboardEntries: []
	};
}

export function normalizePersistedStats(raw: unknown): CodeTyperPersistedStats {
	const defaults = createDefaultPersistedStats();
	if (!raw || typeof raw !== 'object') return defaults;
	const value = raw as Partial<CodeTyperPersistedStats>;
	const bests =
		value.bests && typeof value.bests === 'object' ? (value.bests as CodeTyperPersistedStats['bests']) : {};
	const entries = Array.isArray(value.leaderboardEntries)
		? value.leaderboardEntries.filter(isLeaderboardEntry).slice(0, 20)
		: [];
	return {
		version: 1,
		bests,
		totalXp: typeof value.totalXp === 'number' && Number.isFinite(value.totalXp) ? Math.max(0, value.totalXp) : 0,
		totalRuns:
			typeof value.totalRuns === 'number' && Number.isFinite(value.totalRuns) ? Math.max(0, Math.floor(value.totalRuns)) : 0,
		leaderboardName: typeof value.leaderboardName === 'string' ? value.leaderboardName.slice(0, 24) : '',
		leaderboardEntries: entries
	};
}

function isLeaderboardEntry(value: unknown): value is CodeTyperLeaderboardEntry {
	if (!value || typeof value !== 'object') return false;
	const e = value as Record<string, unknown>;
	return (
		typeof e.name === 'string' &&
		typeof e.wpm === 'number' &&
		typeof e.accuracy === 'number' &&
		typeof e.score === 'number' &&
		typeof e.language === 'string' &&
		typeof e.difficulty === 'string' &&
		typeof e.mode === 'string' &&
		typeof e.timestamp === 'number'
	);
}

export function mergeRunIntoStats(
	current: CodeTyperPersistedStats,
	config: CodeTyperConfig,
	result: CodeTyperRunResult,
	leaderboardName?: string
): CodeTyperPersistedStats {
	const key = getStatsKey(config);
	const prev = current.bests[key];
	const best = {
		bestWpm: Math.max(prev?.bestWpm ?? 0, result.wpm),
		bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, result.accuracy),
		bestScore: Math.max(prev?.bestScore ?? 0, result.score),
		runs: (prev?.runs ?? 0) + 1
	};

	const name = (leaderboardName ?? current.leaderboardName).trim().slice(0, 24);
	const nextEntries = [...current.leaderboardEntries];
	if (name) {
		nextEntries.unshift({
			name,
			wpm: result.wpm,
			accuracy: result.accuracy,
			score: result.score,
			language: config.language,
			difficulty: config.difficulty,
			mode: config.mode,
			timestamp: Date.now()
		});
	}
	nextEntries.sort((a, b) => b.score - a.score || b.wpm - a.wpm);

	return {
		version: 1,
		bests: { ...current.bests, [key]: best },
		totalXp: current.totalXp + result.xpEarned,
		totalRuns: current.totalRuns + 1,
		leaderboardName: name || current.leaderboardName,
		leaderboardEntries: nextEntries.slice(0, 10)
	};
}

export { CODE_TYPER_STATS_KEY };
