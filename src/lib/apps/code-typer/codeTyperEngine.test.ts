import { describe, expect, it } from 'vitest';
import {
	applyChar,
	backspace,
	calculateAccuracy,
	calculateWpm,
	createCodeTyperState,
	createDefaultPersistedStats,
	finishRun,
	getAutoIndent,
	getModeDurationMs,
	handleTextInput,
	mergeRunIntoStats,
	normalizePersistedStats,
	resetRun,
	tick
} from './codeTyperEngine';
import { CODE_TYPER_SNIPPETS, getSnippetsFor, pickSnippet } from './snippets';
import { SURVIVAL_MAX_HEALTH, SURVIVAL_TYPO_DAMAGE } from './types';

describe('codeTyperEngine', () => {
	it('defines snippet pools for every language/difficulty combination', () => {
		const languages = ['JavaScript', 'Python', 'C++', 'SQL', 'HTML/CSS'] as const;
		const difficulties = ['Novice', 'Intermediate', 'Hardcore'] as const;
		for (const language of languages) {
			for (const difficulty of difficulties) {
				const pool = getSnippetsFor(language, difficulty);
				expect(pool.length).toBeGreaterThanOrEqual(2);
				for (const snippet of pool) {
					expect(snippet.code.length).toBeGreaterThan(10);
					expect(snippet.breakdown.length).toBeGreaterThan(20);
				}
			}
		}
		expect(CODE_TYPER_SNIPPETS.length).toBeGreaterThanOrEqual(30);
	});

	it('picks a deterministic snippet with injected random', () => {
		const a = pickSnippet('JavaScript', 'Novice', () => 0);
		const b = pickSnippet('JavaScript', 'Novice', () => 0.99);
		expect(a.language).toBe('JavaScript');
		expect(b.language).toBe('JavaScript');
		expect(getSnippetsFor('JavaScript', 'Novice')).toContainEqual(a);
		expect(getSnippetsFor('JavaScript', 'Novice')).toContainEqual(b);
	});

	it('calculates WPM as ((correctChars / 5) / minutesElapsed)', () => {
		expect(calculateWpm(250, 60_000)).toBe(50);
		expect(calculateWpm(125, 30_000)).toBe(50);
		expect(calculateWpm(0, 30_000)).toBe(0);
		expect(calculateWpm(100, 0)).toBe(0);
	});

	it('calculates accuracy percentage from correct/typed chars', () => {
		expect(calculateAccuracy(0, 0)).toBe(100);
		expect(calculateAccuracy(9, 10)).toBe(90);
		expect(calculateAccuracy(1, 3)).toBeCloseTo(33.3, 1);
	});

	it('auto-handles leading spaces/tabs on Enter', () => {
		const target = 'function x() {\n\treturn 1;\n}';
		const enterIndex = target.indexOf('\n');
		expect(getAutoIndent(target, enterIndex)).toBe('\t');
		expect(getAutoIndent(target, 0)).toBe('');
	});

	it('creates idle state and starts on first accepted char', () => {
		const state = createCodeTyperState(
			{ language: 'JavaScript', difficulty: 'Novice', mode: '30s Sprint' },
			() => 0
		);
		expect(state.phase).toBe('idle');
		expect(state.cursor).toBe(0);
		const res = applyChar(state, state.target[0], 1000);
		expect(res.accepted).toBe(true);
		expect(res.state.phase).toBe('running');
		expect(res.state.startedAtMs).toBe(1000);
		expect(res.state.cursor).toBe(1);
	});

	it('counts correct chars and typos, supports backspace correction', () => {
		const state = createCodeTyperState(
			{ language: 'JavaScript', difficulty: 'Novice', mode: '30s Sprint' },
			() => 0
		);
		const first = state.target[0];
		const wrong = first === 'x' ? 'y' : 'x';
		const r1 = applyChar(state, wrong, 1000);
		expect(r1.isCorrect).toBe(false);
		expect(r1.state.typos).toBe(1);
		expect(r1.state.correctChars).toBe(0);

		const r2 = backspace(r1.state, 1100);
		expect(r2.typos).toBe(0);
		expect(r2.typedChars).toBe(0);
		expect(r2.cursor).toBe(0);

		const r3 = applyChar(r2, first, 1200);
		expect(r3.isCorrect).toBe(true);
		expect(r3.state.correctChars).toBe(1);
	});

	it('applies auto-indent after a correct newline', () => {
		const snippet = getSnippetsFor('JavaScript', 'Novice').find((s) => s.code.includes('\n\t'))!;
		let state = createCodeTyperState(
			{ language: snippet.language, difficulty: snippet.difficulty, mode: '30s Sprint' },
			() => {
				const pool = getSnippetsFor(snippet.language, snippet.difficulty);
				return pool.indexOf(snippet) / pool.length;
			}
		);
		const nlIndex = state.target.indexOf('\n');
		state = handleTextInput(state, state.target.slice(0, nlIndex + 1), 1000).state;
		expect(state.target[state.cursor - 1]).not.toBe('\n');
		expect(state.typed.endsWith('\n\t')).toBe(true);
	});

	it('finishes timed sprint when duration elapses', () => {
		const state = createCodeTyperState(
			{ language: 'JavaScript', difficulty: 'Novice', mode: '30s Sprint' },
			() => 0
		);
		const running = applyChar(state, state.target[0], 1000).state;
		const timed = tick(running, 31_100);
		expect(timed.phase).toBe('finished');
		expect(timed.finishedReason).toBe('timer');
		expect(getModeDurationMs('30s Sprint')).toBe(30_000);
		expect(getModeDurationMs('60s Sprint')).toBe(60_000);
	});

	it('survival mode drains health on typos and ends at zero', () => {
		let state = createCodeTyperState(
			{ language: 'Python', difficulty: 'Novice', mode: 'Survival' },
			() => 0
		);
		const wrong = state.target[0] === 'x' ? 'y' : 'x';
		for (let i = 0; i < Math.ceil(SURVIVAL_MAX_HEALTH / SURVIVAL_TYPO_DAMAGE) + 2; i++) {
			const res = applyChar(state, wrong, 1000 + i * 10);
			state = res.state;
			if (state.phase === 'finished') break;
		}
		expect(state.phase).toBe('finished');
		expect(state.finishedReason).toBe('health');
		expect(state.health).toBe(0);
	});

	it('builds run result with score and xp', () => {
		let state = createCodeTyperState(
			{ language: 'JavaScript', difficulty: 'Intermediate', mode: '60s Sprint' },
			() => 0
		);
		// Type over 20 seconds so WPM/score are computable.
		const step = 20_000 / Math.max(1, state.target.length);
		for (let i = 0; i < state.target.length; i++) {
			const now = 1000 + Math.floor(i * step);
			const res = handleTextInput(state, state.target[i], now);
			state = res.state;
			if (state.phase === 'finished') break;
		}
		const result = finishRun(state, 'completed', 21_000);
		expect(result.completed).toBe(true);
		expect(result.wpm).toBeGreaterThan(0);
		expect(result.accuracy).toBeGreaterThan(0);
		expect(result.score).toBeGreaterThan(0);
		expect(result.xpEarned).toBeGreaterThan(0);
	});

	it('merges run into persisted stats and keeps top leaderboard entries', () => {
		const config = { language: 'JavaScript', difficulty: 'Novice', mode: '30s Sprint' } as const;
		const base = createDefaultPersistedStats();
		const result = {
			correctChars: 100,
			typedChars: 110,
			typos: 10,
			elapsedMs: 30_000,
			wpm: 40,
			accuracy: 90.9,
			completed: true,
			finishedReason: 'completed' as const,
			score: 500,
			xpEarned: 40,
			streak: 15,
			maxStreak: 15
		};
		const merged = mergeRunIntoStats(base, config, result, 'Alice');
		expect(merged.totalRuns).toBe(1);
		expect(merged.totalXp).toBe(40);
		expect(merged.leaderboardName).toBe('Alice');
		expect(merged.leaderboardEntries[0]?.name).toBe('Alice');
		expect(merged.bests['JavaScript::Novice::30s Sprint']?.bestScore).toBe(500);
	});

	it('normalizes invalid persisted stats safely', () => {
		const normalized = normalizePersistedStats({ totalXp: -5, totalRuns: 2.8, leaderboardName: 123 });
		expect(normalized.totalXp).toBe(0);
		expect(normalized.totalRuns).toBe(2);
		expect(normalized.leaderboardName).toBe('');
		expect(normalized.version).toBe(1);
	});

	it('resetRun produces a fresh idle state for new config', () => {
		const state = createCodeTyperState(
			{ language: 'JavaScript', difficulty: 'Novice', mode: '30s Sprint' },
			() => 0
		);
		const progressed = applyChar(state, state.target[0], 1000).state;
		const reset = resetRun(progressed, () => 0, {
			language: 'Python',
			difficulty: 'Hardcore',
			mode: 'Survival'
		});
		expect(reset.phase).toBe('idle');
		expect(reset.cursor).toBe(0);
		expect(reset.config.language).toBe('Python');
		expect(reset.health).toBe(SURVIVAL_MAX_HEALTH);
	});
});
