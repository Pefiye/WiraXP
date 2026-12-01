import { describe, expect, it } from 'vitest';
import {
	CAREER_TRACKS,
	calculateStarsAndXp,
	createDefaultCallSign,
	createInitialRoadmapStats,
	getCareerTracks,
	getDeveloperRank,
	getMaxPossibleStars,
	getStationStatus,
	getTotalStars,
	validateFlexboxAlignment,
	validatePipelineOrder
} from './roadmapEngine';

describe('roadmapEngine', () => {
	it('membuat identitas default GUEST-XXXX (4 digit acak)', () => {
		const callSign = createDefaultCallSign();
		expect(callSign).toMatch(/^GUEST-\d{4}$/);

		const initial = createInitialRoadmapStats();
		expect(initial.callSign).toMatch(/^GUEST-\d{4}$/);
		expect(initial.xp).toBe(0);
		expect(initial.arcadeHistory).toEqual([]);
	});

	it('memiliki 3 peran dengan masing-masing 10 soal dan Boss Quest di setiap kelipatan 5 (#05 & #10)', () => {
		expect(CAREER_TRACKS).toHaveLength(3);

		for (const track of CAREER_TRACKS) {
			expect(track.stations).toHaveLength(10);

			for (const station of track.stations) {
				const shouldBeBoss = station.order % 5 === 0;
				expect(station.isBoss).toBe(shouldBeBoss);
			}
		}

		// 30 stasiun × 3 bintang = 90 bintang maksimal
		expect(getMaxPossibleStars()).toBe(90);
	});

	it('membuka stasiun secara berurutan dari #01 sampai #10', () => {
		const frontend = CAREER_TRACKS[0];
		expect(getStationStatus(frontend.stations[0], frontend.stations, {})).toBe('active');
		expect(getStationStatus(frontend.stations[4], frontend.stations, {})).toBe('locked');
		expect(getStationStatus(frontend.stations[9], frontend.stations, {})).toBe('locked');

		// Simulasi menyelesaikan stasiun 1..4 -> Mid-Boss #05 terbuka
		const clearedAct1: Record<string, { stars: 3; bestTimeRemaining: 20; bestScore: 1000; xpEarned: 500 }> = {};
		for (let i = 1; i <= 4; i++) {
			clearedAct1[`fe-${i}`] = { stars: 3, bestTimeRemaining: 20, bestScore: 1000, xpEarned: 500 };
		}
		expect(getStationStatus(frontend.stations[4], frontend.stations, clearedAct1)).toBe('active');
		expect(getStationStatus(frontend.stations[5], frontend.stations, clearedAct1)).toBe('locked');
	});

	it('memvalidasi urutan kartu pipeline dengan akurat', () => {
		const expected = ['git-add', 'git-commit', 'git-push'];

		expect(validatePipelineOrder(['git-add', null, null], expected).isValid).toBe(false);
		expect(validatePipelineOrder(['git-push', 'git-add', 'git-commit'], expected).isValid).toBe(false);
		expect(validatePipelineOrder(['git-add', 'git-commit', 'git-push'], expected).isValid).toBe(true);
	});

	it('memvalidasi posisi CSS Flexbox Warehouse', () => {
		const config = CAREER_TRACKS[0].stations[2].flexboxConfig!;
		expect(validateFlexboxAlignment('flex-start', 'flex-start', config).isValid).toBe(false);
		expect(validateFlexboxAlignment('center', 'center', config).isValid).toBe(true);
	});

	it('menghitung bintang, XP, skor arcade, dan rank S/A/B', () => {
		const sRank = calculateStarsAndXp(30, 45, 0, 400);
		expect(sRank.stars).toBe(3);
		expect(sRank.rank).toBe('S');

		const bRank = calculateStarsAndXp(2, 45, 2, 400);
		expect(bRank.stars).toBe(1);
		expect(bRank.rank).toBe('B');

		const completed = {
			'fe-1': { stars: 3 as const, bestTimeRemaining: 20, bestScore: 1100, xpEarned: 600 },
			'fe-2': { stars: 3 as const, bestTimeRemaining: 25, bestScore: 1200, xpEarned: 700 }
		};
		expect(getTotalStars(completed)).toBe(6);
		expect(getDeveloperRank(1300, 6)).toBe('Junior Architect');
	});

	it('returns localized career tracks, validation messages, and ranks for en and id', () => {
		const enTracks = getCareerTracks('en');
		const idTracks = getCareerTracks('id');

		expect(enTracks).toHaveLength(3);
		expect(idTracks).toHaveLength(3);

		// Every station in all 3 tracks should have distinct objective text between en and id
		for (let t = 0; t < 3; t++) {
			expect(enTracks[t].description).not.toBe(idTracks[t].description);
			for (let s = 0; s < 10; s++) {
				expect(enTracks[t].stations[s].objective).not.toBe(idTracks[t].stations[s].objective);
			}
		}

		expect(validatePipelineOrder([null, null, null], ['a', 'b', 'c'], 'en').message).toContain(
			'Fill all 3'
		);
		expect(validatePipelineOrder([null, null, null], ['a', 'b', 'c'], 'id').message).toContain(
			'Lengkapi seluruh 3'
		);
		expect(getDeveloperRank(0, 0, 'en')).toBe('Frontend Adventurer');
		expect(getDeveloperRank(0, 0, 'id')).toBe('Petualang Frontend');
	});
});