<script lang="ts">
	import { onDestroy } from 'svelte';
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { getPlayerName } from '$lib/utils/playerIdentity';
	import { submitArcadeScore } from '$lib/utils/scoreApi';
	import {
		playBossStageSound,
		playCollectGoodSound,
		playDamageSound,
		playMissionClearSound
	} from './retroSound';
	import {
		applyTokenOutcome,
		BOSS_ACCURACY_THRESHOLD,
		calculateAccuracy,
		CONVEYOR_DURATION_SEC,
		createInitialStats,
		evaluateBossOutcome,
		getDynamicLevelScaling,
		getMissionById,
		isMissionUnlocked,
		MISSIONS,
		spawnToken,
		type BossOutcome,
		type ConveyorAiStatsMap,
		type ConveyorStats,
		type ConveyorToken,
		type MissionConfig,
		type MissionId
	} from './conveyorAiEngine';

	interface Props {
		windowId: string;
		appId: string;
	}

	type GamePhase = 'select' | 'conveyor' | 'boss' | 'results';

	interface CorePopup {
		id: number;
		text: string;
		positive: boolean;
		offsetX: number;
		offsetY: number;
	}

	let { windowId, appId: _appId }: Props = $props();

	let phase = $state<GamePhase>('select');
	let selectedMissionId = $state<MissionId>('spam-detector');
	let timeLeftSec = $state<number>(CONVEYOR_DURATION_SEC);
	let tokens = $state<ConveyorToken[]>([]);
	let stats = $state<ConveyorStats>(createInitialStats());
	let corePopups = $state<CorePopup[]>([]);
	let bossPromptStep = $state<number>(0);
	let bossOutcome = $state<BossOutcome | null>(null);
	let corePulse = $state<'idle' | 'good' | 'bad'>('idle');
	let draggedItem = $state<{
		token: ConveyorToken;
		clientX: number;
		clientY: number;
	} | null>(null);
	let hoverZone = $state<'discard' | null>(null);

	let discardEl = $state<HTMLElement | null>(null);
	let tutorialStep = $state<'none' | 'toxic'>('none');

	const currentMission: MissionConfig = $derived(getMissionById(selectedMissionId));
	const localizedMission = $derived(localeStore.t.conveyorAi.missions[currentMission.id]);
	const elapsedSec = $derived(Math.max(0, CONVEYOR_DURATION_SEC - timeLeftSec));
	const levelScaling = $derived(getDynamicLevelScaling(currentMission, elapsedSec));
	const activeLaneIndices = $derived(
		Array.from({ length: levelScaling.laneCount }, (_, idx) => idx)
	);
	const accuracy = $derived(calculateAccuracy(stats));
	const savedStatsMap = $derived(
		wiraSave.getPreference<ConveyorAiStatsMap>('conveyorAiStats', {})
	);
	const tutorialSeen = $derived(wiraSave.getPreference<boolean>('conveyorAiTutorialSeen', false));

	function getLocalizedToken(
		missionId: MissionId,
		token: ConveyorToken
	): { label: string; category: string } {
		const m = localeStore.t.conveyorAi.missions[missionId];
		const pool = token.kind === 'clean' ? m.cleanTokens : m.toxicTokens;
		const entry = token.templateIndex !== undefined ? pool[token.templateIndex] : undefined;
		return entry ?? { label: token.label, category: token.category };
	}

	let rafId: number | null = null;
	let bossTimerId: ReturnType<typeof setInterval> | null = null;
	let lastFrameTs = 0;
	let spawnAccumulatorMs = 0;
	let nextTokenId = 1;
	let nextFeedbackId = 1;

	function stopLoops() {
		if (rafId !== null) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
		if (bossTimerId !== null) {
			clearInterval(bossTimerId);
			bossTimerId = null;
		}
		draggedItem = null;
		hoverZone = null;
	}

	onDestroy(() => {
		stopLoops();
	});

	$effect(() => {
		const onReset = () => {
			selectedMissionId = 'spam-detector';
			tutorialStep = 'none';
			returnToSelect();
		};
		window.addEventListener('conveyor-ai-reset', onReset);
		return () => window.removeEventListener('conveyor-ai-reset', onReset);
	});

	function spawnCorePopup(text: string, positive: boolean, laneHint?: number) {
		const id = nextFeedbackId++;
		// Dynamic radial scatter around the AI Core perimeter instead of static center
		const angle =
			laneHint !== undefined
				? ((laneHint + 0.5) / Math.max(1, levelScaling.laneCount) - 0.5) * 1.6 +
					(Math.random() - 0.5) * 0.45
				: Math.random() * Math.PI * 2;
		const radiusX = 28 + Math.random() * 24;
		const radiusY = 22 + Math.random() * 26;
		const offsetX = Math.round(Math.cos(angle) * radiusX - 18);
		const offsetY = Math.round(Math.sin(angle) * radiusY);

		corePopups = [...corePopups.slice(-6), { id, text, positive, offsetX, offsetY }];
		setTimeout(() => {
			corePopups = corePopups.filter((f) => f.id !== id);
		}, 850);
	}

	function pulseCore(kind: 'good' | 'bad') {
		corePulse = kind;
		setTimeout(() => {
			if (corePulse === kind) corePulse = 'idle';
		}, 280);
	}

	function hitTestDropZone(clientX: number, clientY: number): 'discard' | null {
		if (discardEl) {
			const r = discardEl.getBoundingClientRect();
			if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
				return 'discard';
			}
		}
		return null;
	}

	function spawnTutorialToken(kind: 'clean' | 'toxic'): ConveyorToken {
		const mission = getMissionById('spam-detector');
		const template = kind === 'clean' ? mission.cleanTokens[0] : mission.toxicTokens[0];
		return {
			id: nextTokenId++,
			label: template.label,
			kind: template.kind,
			category: template.category,
			templateIndex: 0,
			lane: 1,
			xPct: 38,
			speedPctPerSec: 0
		};
	}

	function beginLiveConveyor(missionId: MissionId) {
		tutorialStep = 'none';
		stats = createInitialStats();
		timeLeftSec = CONVEYOR_DURATION_SEC;

		const mission = getMissionById(missionId);
		const initialScaling = getDynamicLevelScaling(mission, 0);
		tokens = [
			spawnToken(
				mission,
				nextTokenId++,
				Math.random,
				initialScaling.laneCount,
				initialScaling.speedMultiplier
			)
		];
		spawnAccumulatorMs = 0;
		lastFrameTs = performance.now();

		const tick = (now: number) => {
			if (phase !== 'conveyor') return;
			const dtMs = Math.min(now - lastFrameTs, 100);
			lastFrameTs = now;
			const dtSec = dtMs / 1000;

			timeLeftSec = Math.max(0, timeLeftSec - dtSec);
			const currentElapsed = CONVEYOR_DURATION_SEC - timeLeftSec;
			const scaling = getDynamicLevelScaling(mission, currentElapsed);
			spawnAccumulatorMs += dtMs;

			let activeTokens = tokens.map((t) => ({
				...t,
				xPct: t.xPct + t.speedPctPerSec * dtSec
			}));

			if (spawnAccumulatorMs >= scaling.spawnIntervalMs && timeLeftSec > 1.5) {
				spawnAccumulatorMs = 0;
				activeTokens = [
					...activeTokens,
					spawnToken(
						mission,
						nextTokenId++,
						Math.random,
						scaling.laneCount,
						scaling.speedMultiplier
					)
				];
			}

			const remaining: ConveyorToken[] = [];
			for (const token of activeTokens) {
				if (token.xPct >= 100) {
					// Belt feeds directly into the AI Core: clean data trains (+pts), toxic data damages AI Core!
					if (token.kind === 'clean') {
						stats = applyTokenOutcome(stats, true);
						const bonus = Math.min(stats.streak - 1, 5) * 20;
						pulseCore('good');
						playCollectGoodSound(stats.streak);
						spawnCorePopup(`+${100 + bonus}`, true, token.lane);
					} else {
						stats = applyTokenOutcome(stats, false);
						pulseCore('bad');
						playDamageSound();
						spawnCorePopup(localeStore.t.conveyorAi.dmgPopup, false, token.lane);
					}
				} else {
					remaining.push(token);
				}
			}
			tokens = remaining;

			if (timeLeftSec <= 0) {
				beginBossPhase();
				return;
			}

			rafId = requestAnimationFrame(tick);
		};

		rafId = requestAnimationFrame(tick);
	}

	function skipTutorial() {
		wiraSave.setPreference('conveyorAiTutorialSeen', true);
		beginLiveConveyor(selectedMissionId);
	}

	function startMission(missionId: MissionId) {
		if (!isMissionUnlocked(missionId, savedStatsMap)) return;
		stopLoops();
		selectedMissionId = missionId;
		stats = createInitialStats();
		tokens = [];
		corePopups = [];
		bossPromptStep = 0;
		bossOutcome = null;
		timeLeftSec = CONVEYOR_DURATION_SEC;
		phase = 'conveyor';

		if (missionId === 'spam-detector' && !tutorialSeen) {
			tutorialStep = 'toxic';
			tokens = [spawnTutorialToken('toxic')];
			return;
		}

		beginLiveConveyor(missionId);
	}

	let activePointerId: number | null = null;
	let dragStartPos = { x: 0, y: 0 };

	function handleTokenPointerDown(e: PointerEvent, tokenId: number) {
		if (phase !== 'conveyor' || e.button !== 0 || draggedItem) return;
		const target = tokens.find((t) => t.id === tokenId);
		if (!target) return;

		e.preventDefault();
		e.stopPropagation();
		(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
		activePointerId = e.pointerId;
		dragStartPos = { x: e.clientX, y: e.clientY };

		tokens = tokens.filter((t) => t.id !== tokenId);
		draggedItem = {
			token: target,
			clientX: e.clientX,
			clientY: e.clientY
		};
		hoverZone = hitTestDropZone(e.clientX, e.clientY);
	}

	function handleGlobalPointerMove(e: PointerEvent) {
		if (!draggedItem || phase !== 'conveyor') return;
		if (activePointerId !== null && e.pointerId !== activePointerId) return;
		draggedItem = {
			...draggedItem,
			clientX: e.clientX,
			clientY: e.clientY
		};
		hoverZone = hitTestDropZone(e.clientX, e.clientY);
	}

	function handleGlobalPointerUp(e: PointerEvent) {
		if (!draggedItem) return;
		if (activePointerId !== null && e.pointerId !== activePointerId) return;
		const { token } = draggedItem;
		const movedDist = Math.hypot(e.clientX - dragStartPos.x, e.clientY - dragStartPos.y);
		// Quick tap (< 10px movement) or dropping onto the Quarantine/Discard zone discards the token
		const zone = movedDist < 10 ? 'discard' : hitTestDropZone(e.clientX, e.clientY);
		draggedItem = null;
		hoverZone = null;
		activePointerId = null;

		if (phase !== 'conveyor') return;

		if (tutorialStep === 'toxic') {
			if (zone === 'discard') {
				playCollectGoodSound(1);
				spawnCorePopup(localeStore.t.conveyorAi.purgedPopup, true, token.lane);
				wiraSave.setPreference('conveyorAiTutorialSeen', true);
				beginLiveConveyor(selectedMissionId);
			} else {
				tokens = [token];
			}
			return;
		}

		if (zone === 'discard') {
			const isToxic = token.kind === 'toxic';
			stats = applyTokenOutcome(stats, isToxic);
			if (isToxic) {
				const bonus = Math.min(stats.streak - 1, 5) * 20;
				playCollectGoodSound(stats.streak);
				spawnCorePopup(`+${100 + bonus}`, true, token.lane);
			} else {
				// Discarding clean/good data penalizes accuracy & score
				pulseCore('bad');
				playDamageSound();
				spawnCorePopup(localeStore.t.conveyorAi.goodLostPopup, false, token.lane);
			}
		} else {
			// Dropped outside Quarantine zone: return token back onto the belt
			tokens = [...tokens, token];
		}
	}

	function beginBossPhase() {
		stopLoops();
		tokens = [];
		phase = 'boss';
		bossPromptStep = 0;
		const outcome = evaluateBossOutcome(stats);
		bossOutcome = outcome;

		bossTimerId = setInterval(() => {
			if (bossPromptStep < currentMission.bossPrompts.length) {
				playBossStageSound(bossPromptStep, outcome.passed);
				bossPromptStep += 1;
			} else {
				if (bossTimerId !== null) {
					clearInterval(bossTimerId);
					bossTimerId = null;
				}
				playMissionClearSound(outcome.passed);
				saveMissionResult(currentMission.id, outcome);
				phase = 'results';
			}
		}, 650);
	}

	function saveMissionResult(missionId: MissionId, outcome: BossOutcome) {
		const prev = savedStatsMap[missionId];
		const updated: ConveyorAiStatsMap = {
			...savedStatsMap,
			[missionId]: {
				bestScore: Math.max(prev?.bestScore ?? 0, outcome.finalScore),
				bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, outcome.accuracy),
				bossDefeated: Boolean(prev?.bossDefeated || outcome.passed)
			}
		};
		wiraSave.setPreference('conveyorAiStats', updated);

		if (outcome.finalScore > 0) {
			const playerName = getPlayerName();
			const elapsedSec = Math.max(2, Math.round(CONVEYOR_DURATION_SEC - timeLeftSec + 5));
			void submitArcadeScore({
				playerName,
				appId: 'conveyor-ai',
				caseId: missionId,
				score: outcome.finalScore,
				timeSeconds: elapsedSec,
				metrics: {
					accuracy: outcome.accuracy,
					bossPassed: outcome.passed
				}
			});
		}
	}

	function returnToSelect() {
		stopLoops();
		tokens = [];
		phase = 'select';
	}
</script>

<svelte:window
	onpointermove={handleGlobalPointerMove}
	onpointerup={handleGlobalPointerUp}
	onpointercancel={handleGlobalPointerUp}
/>

<div
	class="@container flex flex-col h-full bg-[#ECE9D8] text-neutral-900 select-none overflow-hidden"
	data-testid="conveyor-ai-root-{windowId}"
>
	{#if phase === 'select'}
		<div class="flex flex-col gap-2.5 @sm:gap-3 p-2.5 @sm:p-3 h-full overflow-auto">
			<div
				class="flex items-center justify-between gap-2.5 @sm:gap-3 bg-[#0A246A] text-white px-2.5 @sm:px-3 py-2 @sm:py-2.5 rounded-[3px] border border-[#003C74] shrink-0"
			>
				<div class="flex items-center gap-2 @sm:gap-2.5 min-w-0">
					<div
						class="w-7 h-7 @sm:w-8 @sm:h-8 rounded-[3px] bg-white/15 border border-white/30 flex items-center justify-center shrink-0"
					>
						<XpIcon name="cpu-fill" class="w-4 h-4 @sm:w-5 @sm:h-5" />
					</div>
					<div class="min-w-0">
						<div class="text-xs @sm:text-sm font-bold leading-tight truncate">{localeStore.t.conveyorAi.headerTitle}</div>
						<div class="text-[10px] @sm:text-[11px] text-[#DCE8FF] leading-snug">
							{localeStore.t.conveyorAi.headerSubtitle}
						</div>
					</div>
				</div>
			</div>

			<div class="grid grid-cols-1 @lg:grid-cols-3 gap-2 @sm:gap-2.5 flex-1">
				{#each MISSIONS as mission, idx (mission.id)}
					{@const record = savedStatsMap[mission.id]}
					{@const unlocked = isMissionUnlocked(mission.id, savedStatsMap)}
					{@const mLocale = localeStore.t.conveyorAi.missions[mission.id]}
					<div
						class="flex flex-col justify-between border rounded-[3px] p-2.5 @sm:p-3 shadow-xs {unlocked
							? 'bg-white border-[#7F9DB9]'
							: 'bg-neutral-100 border-[#ACA899] opacity-80'}"
						data-testid="mission-card-{mission.id}"
						data-unlocked={unlocked}
					>
						<div class="flex flex-col gap-1.5">
							<div class="flex items-center justify-between gap-1 flex-wrap">
								<span
									class="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[2px] {mission.difficulty ===
									'Standard'
										? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
										: mission.difficulty === 'Elevated'
											? 'bg-amber-100 text-amber-800 border border-amber-300'
											: 'bg-red-100 text-red-800 border border-red-300'}"
								>
									Lv.{idx + 1} • {localeStore.t.conveyorAi.difficulty[mission.difficulty]}
								</span>
								{#if record?.bossDefeated}
									<span
										class="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded-[2px]"
									>
										{localeStore.t.conveyorAi.clearedBadge}
									</span>
								{:else if !unlocked}
									<span
										class="text-[10px] font-bold text-neutral-600 bg-neutral-200 border border-neutral-300 px-1.5 py-0.5 rounded-[2px]"
									>
										{localeStore.t.conveyorAi.lockedBadge}
									</span>
								{/if}
							</div>

							<h3 class="text-xs font-bold text-[#003C74] mt-0.5">{mLocale.name}</h3>
							<p class="text-[11px] text-neutral-700 leading-snug">{mLocale.subtitle}</p>
						</div>

						<div class="flex flex-col gap-2 mt-2.5 @sm:mt-3 pt-2 border-t border-[#ACA899]/50">
							<div class="text-[10px] font-mono text-neutral-600 flex flex-wrap justify-between gap-x-2 gap-y-0.5">
								<span>{localeStore.t.conveyorAi.bestScore}: {record ? record.bestScore : '—'}</span>
								<span>{localeStore.t.conveyorAi.accuracy}: {record ? `${record.bestAccuracy}%` : '—'}</span>
							</div>
							<button
								type="button"
								disabled={!unlocked}
								onclick={() => startMission(mission.id)}
								data-testid="start-mission-{mission.id}"
								class="xp-btn w-full py-1.5 text-xs font-bold {unlocked
									? 'text-neutral-900 cursor-pointer'
									: 'text-neutral-500 cursor-not-allowed opacity-65'}"
							>
								{unlocked ? localeStore.t.conveyorAi.startMission : localeStore.t.conveyorAi.unlockRequirement(idx)}
							</button>
						</div>
					</div>
				{/each}
			</div>
		</div>
	{:else if phase === 'conveyor'}
		<div class="flex flex-col h-full p-1.5 @sm:p-2.5 gap-1.5 @sm:gap-2 min-h-0 overflow-hidden">
		<!-- Top HUD -->
			<div
				class="flex flex-wrap items-center justify-between gap-1.5 @sm:gap-2 bg-white border border-[#7F9DB9] px-2 @sm:px-3 py-1 @sm:py-1.5 rounded-[2px] shrink-0"
			>
				<div class="flex items-center gap-1.5 @sm:gap-2 min-w-0">
					<span class="text-[11px] @sm:text-xs font-bold text-[#003C74] truncate max-w-[120px] @md:max-w-none"
						>{localizedMission.name}</span
					>
					<span class="text-[10px] font-mono bg-[#ECE9D8] px-1.5 py-0.5 border border-[#ACA899] shrink-0">
						{localeStore.t.conveyorAi.streak} {stats.streak}
					</span>
				</div>

				<div class="flex items-center gap-1.5 @sm:gap-3 @md:gap-4 ml-auto shrink-0">
					<div class="flex items-center gap-1 @sm:gap-1.5">
						<span class="hidden @md:inline text-[11px] text-neutral-600">{localeStore.t.conveyorAi.accuracy}:</span>
						<div
							class="relative w-12 @sm:w-16 @md:w-24 h-3 @sm:h-3.5 bg-neutral-200 border border-[#7F9DB9] overflow-hidden rounded-[2px]"
						>
							<div
								class="h-full transition-all duration-150 {accuracy >= BOSS_ACCURACY_THRESHOLD
									? 'bg-emerald-500'
									: 'bg-red-500'}"
								style:width="{accuracy}%"
							></div>
							<div
								class="absolute top-0 bottom-0 w-[2px] bg-neutral-900/70"
								style:left="{BOSS_ACCURACY_THRESHOLD}%"
								title={localeStore.t.conveyorAi.bossThresholdTitle(BOSS_ACCURACY_THRESHOLD)}
							></div>
						</div>
						<span
							class="text-[11px] @sm:text-xs font-mono font-bold {accuracy >= BOSS_ACCURACY_THRESHOLD
								? 'text-emerald-700'
								: 'text-red-700'}"
							data-testid="conveyor-accuracy"
						>
							{accuracy}%
						</span>
					</div>

					<div class="text-[11px] @sm:text-xs font-mono">
						<span class="hidden @md:inline">{localeStore.t.conveyorAi.score}: </span><strong data-testid="conveyor-score"
							>{stats.score}</strong
						>
					</div>

					<div
						class="text-[11px] @sm:text-xs font-mono font-bold px-1.5 @sm:px-2 py-0.5 rounded-[2px] border {timeLeftSec <= 10
							? 'bg-red-100 text-red-700 border-red-400'
							: 'bg-[#ECE9D8] text-neutral-900 border-[#ACA899]'}"
						data-testid="conveyor-timer"
					>
						{timeLeftSec.toFixed(1)}s
					</div>

					<button
						type="button"
						onclick={returnToSelect}
						class="xp-btn px-1.5 @sm:px-2 py-0.5 text-[10px] @sm:text-[11px] cursor-pointer"
					>
						{localeStore.t.conveyorAi.abortBtn}
					</button>
				</div>
			</div>

			{#if tutorialStep !== 'none'}
				<div
					class="flex items-center justify-between gap-2 bg-[#FFFFE1] border-2 border-[#0054E3] px-2 @sm:px-2.5 py-1 rounded-[2px] text-[10px] @sm:text-xs leading-snug shrink-0"
					data-testid="conveyor-tutorial-banner"
					data-tutorial-step={tutorialStep}
				>
					<div class="min-w-0">
						<strong class="text-[#003C74]">{localeStore.t.conveyorAi.tutorialTitle}</strong>
						{localeStore.t.conveyorAi.tutorialText}
					</div>
					<button
						type="button"
						onclick={skipTutorial}
						class="xp-btn px-2 py-0.5 text-[10px] shrink-0 cursor-pointer"
					>
						{localeStore.t.conveyorAi.skipBtn}
					</button>
				</div>
			{/if}

			<!-- Dynamic Multi-Lane Conveyor Arena + Quarantine Drop Zone -->
			<div class="flex-1 flex flex-col gap-1.5 @sm:gap-2 min-h-0 touch-none overscroll-none">
				<div class="flex-1 flex flex-col @md:flex-row gap-1.5 @sm:gap-2 min-h-0">
					<!-- Dynamic Lanes (3 up to 6) -->
					<div
						class="flex-1 flex flex-col justify-between gap-1 bg-[#1D2432] border-2 border-[#7F9DB9] p-1 @sm:p-2 rounded-[3px] relative overflow-hidden touch-none min-h-0"
						data-testid="conveyor-lanes"
						data-lane-count={levelScaling.laneCount}
					>
						{#each activeLaneIndices as laneIdx (laneIdx)}
							<div
								class="flex-1 relative rounded-[2px] border border-slate-600/80 bg-[#2A3346] overflow-hidden flex items-center min-h-0"
								data-testid="conveyor-lane-{laneIdx}"
							>
								<!-- Belt direction indicator -->
								<div
									class="absolute inset-0 opacity-20 pointer-events-none flex items-center justify-around text-slate-300 font-mono text-[10px] @sm:text-xs tracking-[0.5em]"
								>
									<span>&gt;&gt;&gt;</span>
									<span>&gt;&gt;&gt;</span>
									<span class="hidden @sm:inline">&gt;&gt;&gt;</span>
								</div>

								<span
									class="absolute left-1.5 top-0.5 text-[8px] @sm:text-[9px] font-mono text-slate-400/80 pointer-events-none"
								>
									{localeStore.t.conveyorAi.laneLabel(laneIdx + 1)}
								</span>

								{#each tokens.filter((t) => t.lane === laneIdx) as token (token.id)}
									{@const clampedPct = Math.min(94, Math.max(6, token.xPct))}
									{@const tokenText = getLocalizedToken(currentMission.id, token)}
									<button
										type="button"
										onpointerdown={(e) => handleTokenPointerDown(e, token.id)}
										data-testid="conveyor-token-{token.id}"
										data-token-kind={token.kind}
										class="absolute left-0 will-change-transform px-1.5 @sm:px-2.5 py-0.5 @sm:py-1 rounded-[3px] border text-left shadow-md cursor-grab active:cursor-grabbing touch-none hover:brightness-110 max-w-[140px] @sm:max-w-none {token.kind ===
										'toxic'
											? 'bg-red-950/95 border-red-400 text-red-100'
											: 'bg-emerald-950/95 border-emerald-400 text-emerald-100'}"
										style:left="{clampedPct}%"
										style:transform="translate3d(-50%, 0, 0)"
									>
										<div class="text-[10px] @sm:text-[11px] font-bold whitespace-nowrap truncate leading-tight">
											{tokenText.label}
										</div>
										<div class="text-[8px] @sm:text-[9px] font-mono opacity-80 uppercase leading-none truncate">
											{tokenText.category}
										</div>
									</button>
								{/each}
							</div>
						{/each}
					</div>

					<!-- Right/Bottom AI Core Intake + Dynamic Floating Popups -->
					<div class="h-12 @md:h-auto @md:w-32 @lg:w-36 shrink-0 flex flex-row relative">
						<div
							class="flex-1 rounded-[3px] border-2 flex flex-row @md:flex-col items-center justify-center gap-2 @md:gap-1 px-2.5 py-1.5 @md:p-2.5 text-center transition-all duration-150 relative overflow-visible {corePulse ===
							'good'
								? 'bg-emerald-900 border-emerald-300 text-white shadow-[0_0_14px_rgba(16,185,129,0.65)] scale-[1.02]'
								: corePulse === 'bad'
									? 'bg-red-900 border-red-400 text-white shadow-[0_0_16px_rgba(239,68,68,0.8)] scale-[0.98]'
									: 'bg-[#0F2A56] border-[#4B95FA] text-[#DCE8FF]'}"
							data-testid="ai-core-hopper"
						>
							<XpIcon name="cpu-fill" class="w-5 h-5 @md:w-8 @md:h-8 @md:mb-1 shrink-0" />
							<div class="text-xs font-bold">{localeStore.t.conveyorAi.aiCore}</div>
							<div class="text-[9px] font-mono opacity-80">
								{localeStore.t.conveyorAi.lanesSpeedLabel(
									levelScaling.laneCount,
									levelScaling.speedMultiplier.toFixed(2)
								)}
							</div>

							<!-- Dynamic Floating +/- Popups around the AI Core -->
							{#each corePopups as popup (popup.id)}
								<div
									class="conveyor-core-popup absolute z-30 pointer-events-none whitespace-nowrap text-xs font-mono font-extrabold px-1.5 py-0.5 rounded-[2px] shadow-md border {popup.positive
										? 'bg-emerald-500 text-white border-emerald-200'
										: 'bg-red-600 text-white border-red-200'}"
									style:left="calc(50% + {popup.offsetX}px)"
									style:top="calc(50% + {popup.offsetY}px)"
									data-testid="core-floating-popup"
								>
									{popup.text}
								</div>
							{/each}
						</div>
					</div>
				</div>

				<!-- Quarantine / Discard Drop Zone for Bad/Toxic Items -->
				<div
					bind:this={discardEl}
					class="h-11 @sm:h-14 shrink-0 rounded-[3px] border-2 border-dashed flex items-center justify-center gap-1.5 @sm:gap-2 px-2 @sm:px-3 transition-colors {hoverZone ===
					'discard'
						? 'bg-red-950 border-red-400 text-red-100 shadow-[0_0_12px_rgba(239,68,68,0.5)]'
						: 'bg-neutral-800/90 border-red-400/70 text-red-200'}"
					data-testid="quarantine-discard-zone"
				>
					<XpIcon name="trash-fill" class="w-3.5 h-3.5 @sm:w-4 @sm:h-4 text-red-400 shrink-0" />
					<span class="text-[10px] @sm:text-xs font-bold uppercase tracking-wide text-center leading-tight">
						{localeStore.t.conveyorAi.quarantineZone}
					</span>
				</div>
			</div>
		</div>
		{#if draggedItem}
			{@const draggedText = getLocalizedToken(currentMission.id, draggedItem.token)}
			<div
				class="fixed left-0 top-0 will-change-transform pointer-events-none z-[9999] px-2.5 py-1.5 rounded-[3px] border-2 text-left shadow-xl {draggedItem
					.token.kind === 'toxic'
					? 'bg-red-950 border-red-300 text-red-100'
					: 'bg-emerald-950 border-emerald-300 text-emerald-100'}"
				style:transform="translate3d({draggedItem.clientX}px, {draggedItem.clientY}px, 0) translate(-50%, -50%) scale(1.05)"
				data-testid="conveyor-dragged-token"
			>
				<div class="text-[11px] font-bold whitespace-nowrap leading-tight">
					{draggedText.label}
				</div>
				<div class="text-[9px] font-mono opacity-80 uppercase">
					{draggedText.category}
				</div>
			</div>
		{/if}
	{:else if phase === 'boss' && bossOutcome}
		<div class="flex flex-col h-full p-2.5 @sm:p-3 gap-2.5 @sm:gap-3 bg-[#101828] text-white overflow-auto">
			<div
				class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 pb-2 shrink-0"
				data-testid="boss-phase-header"
			>
				<div class="min-w-0">
					<div class="text-[10px] font-mono uppercase text-amber-300">
						{localeStore.t.conveyorAi.inferenceDefense}
					</div>
					<div class="text-xs @sm:text-sm font-bold text-red-400 truncate">{localizedMission.bossName} {localeStore.t.conveyorAi.attacks}</div>
				</div>
				<div class="text-[11px] @sm:text-xs font-mono shrink-0">
					{localeStore.t.conveyorAi.trainedAccuracy}
					<strong class={bossOutcome.passed ? 'text-emerald-400' : 'text-red-400'}>
						{bossOutcome.accuracy}%
					</strong>
				</div>
			</div>

			<div class="flex-1 flex flex-col gap-1.5 @sm:gap-2 justify-center min-h-0">
				{#each currentMission.bossPrompts as item, idx (idx)}
					{@const revealed = idx < bossPromptStep}
					{@const localizedPrompt = localizedMission.bossPrompts[idx] ?? item}
					<div
						class="flex flex-wrap @sm:flex-nowrap items-center justify-between gap-1.5 @sm:gap-2 px-2.5 @sm:px-3 py-1.5 @sm:py-2 rounded-[3px] border transition-all {revealed
							? bossOutcome.passed
								? 'bg-emerald-950/70 border-emerald-400'
								: 'bg-red-950/70 border-red-500'
							: 'bg-slate-900/50 border-slate-700 opacity-45'}"
					>
						<span class="text-[11px] @sm:text-xs font-mono truncate min-w-0 flex-1">{localizedPrompt.prompt}</span>
						{#if revealed}
							{#if bossOutcome.passed}
								<span
									class="text-[9px] @sm:text-[10px] font-mono font-bold text-emerald-300 bg-emerald-900/80 px-1.5 @sm:px-2 py-0.5 rounded-[2px] shrink-0"
								>
									{localeStore.t.conveyorAi.laser} {localizedPrompt.expectedAction}
								</span>
							{:else}
								<span
									class="text-[9px] @sm:text-[10px] font-mono font-bold text-red-300 bg-red-900/80 px-1.5 @sm:px-2 py-0.5 rounded-[2px] shrink-0"
								>
									{localeStore.t.conveyorAi.modelError}
								</span>
							{/if}
						{:else}
							<span class="text-[9px] @sm:text-[10px] font-mono text-slate-400 shrink-0">{localeStore.t.conveyorAi.pending}</span>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	{:else if phase === 'results' && bossOutcome}
		<div class="flex flex-col items-center justify-center h-full p-2.5 @sm:p-4 overflow-auto">
			<div
				class="w-full max-w-md bg-white border-2 rounded-[4px] p-3 @sm:p-4 shadow-md flex flex-col gap-2.5 @sm:gap-3 my-auto {bossOutcome.passed
					? 'border-emerald-600'
					: 'border-red-600'}"
				data-testid="conveyor-results"
			>
				<div class="flex items-center gap-2.5">
					<div
						class="w-8 h-8 @sm:w-9 @sm:h-9 rounded-[3px] flex items-center justify-center text-white shrink-0 {bossOutcome.passed
							? 'bg-emerald-600'
							: 'bg-red-600'}"
					>
						<XpIcon name={bossOutcome.passed ? 'cpu-fill' : 'bug-fill'} class="w-4 h-4 @sm:w-5 @sm:h-5" />
					</div>
					<div class="min-w-0">
						<h2 class="text-xs @sm:text-sm font-bold {bossOutcome.passed ? 'text-emerald-800' : 'text-red-800'}">
							{bossOutcome.passed
								? localeStore.t.conveyorAi.bossDefeatedTitle(localizedMission.bossName)
								: localeStore.t.conveyorAi.modelCrashTitle(
										bossOutcome.failureReason
											? localeStore.t.conveyorAi.failureReasons[bossOutcome.failureReason]
											: ''
									)}
						</h2>
						<p class="text-[10px] @sm:text-[11px] text-neutral-600 leading-snug">
							{bossOutcome.passed
								? localeStore.t.conveyorAi.defenseSuccessDesc
								: localeStore.t.conveyorAi.defenseFailedDesc(bossOutcome.accuracy, BOSS_ACCURACY_THRESHOLD)}
						</p>
					</div>
				</div>

				<div
					class="grid grid-cols-1 @xs:grid-cols-2 gap-1.5 @sm:gap-2 bg-[#ECE9D8] border border-[#ACA899] p-2 @sm:p-2.5 rounded-[2px] text-[11px] @sm:text-xs font-mono"
				>
					<div>{localeStore.t.conveyorAi.accuracy}: <strong>{bossOutcome.accuracy}%</strong></div>
					<div>{localeStore.t.conveyorAi.maxStreak} <strong>{stats.maxStreak}</strong></div>
					<div>{localeStore.t.conveyorAi.correct} <strong>{stats.correctCount}</strong></div>
					<div>{localeStore.t.conveyorAi.mistakes} <strong>{stats.mistakeCount}</strong></div>
					<div>{localeStore.t.conveyorAi.bossBonus} <strong>+{bossOutcome.bonusPoints}</strong></div>
					<div>{localeStore.t.conveyorAi.finalScore} <strong>{bossOutcome.finalScore}</strong></div>
				</div>

				<div class="flex flex-wrap items-center justify-end gap-2 pt-1">
						<button
							type="button"
							onclick={() => startMission(currentMission.id)}
							class="xp-btn px-3 py-1.5 text-xs font-bold cursor-pointer"
						>
							{localeStore.t.conveyorAi.playAgain}
						</button>
					<button
						type="button"
						onclick={returnToSelect}
						class="xp-btn px-3 py-1.5 text-xs cursor-pointer"
					>
						{localeStore.t.conveyorAi.nextBtn}
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	@keyframes corePopupFloat {
		0% {
			opacity: 0;
			transform: translate3d(0, 6px, 0) scale(0.85);
		}
		20% {
			opacity: 1;
			transform: translate3d(0, 0, 0) scale(1.05);
		}
		100% {
			opacity: 0;
			transform: translate3d(0, -26px, 0) scale(0.95);
		}
	}

	.conveyor-core-popup {
		animation: corePopupFloat 0.85s ease-out forwards;
	}
</style>
