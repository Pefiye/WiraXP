import { describe, expect, it } from 'vitest';
import {
	applyTokenOutcome,
	BOSS_ACCURACY_THRESHOLD,
	BOSS_VICTORY_BONUS,
	calculateAccuracy,
	createInitialStats,
	evaluateBossOutcome,
	getDynamicLevelScaling,
	getMissionById,
	isMissionUnlocked,
	MISSIONS,
	spawnToken
} from './conveyorAiEngine';

describe('conveyorAiEngine', () => {
	it('defines 3 missions with non-empty clean, toxic, and boss prompt pools', () => {
		expect(MISSIONS).toHaveLength(3);
		for (const mission of MISSIONS) {
			expect(mission.cleanTokens.length).toBeGreaterThanOrEqual(4);
			expect(mission.toxicTokens.length).toBeGreaterThanOrEqual(4);
			expect(mission.bossPrompts).toHaveLength(5);
		}
	});

	it('starts at 100% accuracy and updates accuracy & streak on outcomes', () => {
		let stats = createInitialStats();
		expect(calculateAccuracy(stats)).toBe(100);

		stats = applyTokenOutcome(stats, true);
		expect(stats.score).toBe(100);
		expect(stats.streak).toBe(1);
		expect(calculateAccuracy(stats)).toBe(100);

		stats = applyTokenOutcome(stats, true);
		expect(stats.score).toBe(220);
		expect(stats.streak).toBe(2);

		stats = applyTokenOutcome(stats, false);
		expect(stats.score).toBe(170);
		expect(stats.streak).toBe(0);
		expect(stats.maxStreak).toBe(2);
		expect(calculateAccuracy(stats)).toBe(67);
	});

	it('never drops score below zero on mistakes', () => {
		const stats = applyTokenOutcome(createInitialStats(), false);
		expect(stats.score).toBe(0);
	});

	it('scales lanes from 3 up to 6 and increases speed across levels and elapsed time', () => {
		const lv1 = getMissionById('spam-detector');
		const lv3 = getMissionById('medical-ai');

		expect(getDynamicLevelScaling(lv1, 0).laneCount).toBe(3);
		expect(getDynamicLevelScaling(lv1, 45).laneCount).toBe(4);

		expect(getDynamicLevelScaling(lv3, 0).laneCount).toBe(4);
		expect(getDynamicLevelScaling(lv3, 45).laneCount).toBe(6);
		expect(getDynamicLevelScaling(lv3, 45).speedMultiplier).toBeGreaterThan(1.3);
	});

	it('spawns tokens across active lanes with deterministic rng', () => {
		const mission = getMissionById('cyber-guard');
		const toxic = spawnToken(mission, 1, () => 0.1, 4, 1.2);
		expect(toxic.id).toBe(1);
		expect(toxic.kind).toBe('toxic');
		expect(toxic.lane).toBe(0);
		expect(toxic.xPct).toBe(0);

		const clean = spawnToken(mission, 2, () => 0.9, 6, 1.2);
		expect(clean.id).toBe(2);
		expect(clean.kind).toBe('clean');
		expect(clean.lane).toBe(5);
	});

	it('evaluates boss victory when accuracy >= 85% and crash when < 85%', () => {
		let passing = createInitialStats();
		for (let i = 0; i < 17; i++) passing = applyTokenOutcome(passing, true);
		for (let i = 0; i < 3; i++) passing = applyTokenOutcome(passing, false);
		expect(calculateAccuracy(passing)).toBe(BOSS_ACCURACY_THRESHOLD);

		const win = evaluateBossOutcome(passing);
		expect(win.passed).toBe(true);
		expect(win.bonusPoints).toBe(BOSS_VICTORY_BONUS);
		expect(win.finalScore).toBe(passing.score + BOSS_VICTORY_BONUS);
		expect(win.failureReason).toBeNull();

		let underfit = createInitialStats();
		for (let i = 0; i < 4; i++) underfit = applyTokenOutcome(underfit, true);
		for (let i = 0; i < 2; i++) underfit = applyTokenOutcome(underfit, false);
		const underfitOutcome = evaluateBossOutcome(underfit);
		expect(underfitOutcome.passed).toBe(false);
		expect(underfitOutcome.bonusPoints).toBe(0);
		expect(underfitOutcome.failureReason).toBe('Underfitting');

		let overfit = createInitialStats();
		for (let i = 0; i < 10; i++) overfit = applyTokenOutcome(overfit, true);
		for (let i = 0; i < 4; i++) overfit = applyTokenOutcome(overfit, false);
		const overfitOutcome = evaluateBossOutcome(overfit);
		expect(overfitOutcome.passed).toBe(false);
		expect(overfitOutcome.failureReason).toBe('Overfitting');
	});

	it('unlocks level 2 only after beating level 1, and level 3 after beating level 2', () => {
		expect(isMissionUnlocked('spam-detector', {})).toBe(true);
		expect(isMissionUnlocked('cyber-guard', {})).toBe(false);
		expect(isMissionUnlocked('medical-ai', {})).toBe(false);

		const afterLv1Fail = {
			'spam-detector': { bestScore: 400, bestAccuracy: 70, bossDefeated: false }
		};
		expect(isMissionUnlocked('cyber-guard', afterLv1Fail)).toBe(false);

		const afterLv1Win = {
			'spam-detector': { bestScore: 2500, bestAccuracy: 95, bossDefeated: true }
		};
		expect(isMissionUnlocked('cyber-guard', afterLv1Win)).toBe(true);
		expect(isMissionUnlocked('medical-ai', afterLv1Win)).toBe(false);

		const afterLv2Win = {
			...afterLv1Win,
			'cyber-guard': { bestScore: 2800, bestAccuracy: 90, bossDefeated: true }
		};
		expect(isMissionUnlocked('medical-ai', afterLv2Win)).toBe(true);
	});
});
