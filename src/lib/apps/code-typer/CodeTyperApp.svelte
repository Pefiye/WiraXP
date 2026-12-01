<script lang="ts">
	import { onMount } from 'svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { getPlayerName, setPlayerName } from '$lib/utils/playerIdentity';
	import { submitArcadeScore } from '$lib/utils/scoreApi';
	import {
		CODE_TYPER_DIFFICULTIES,
		CODE_TYPER_LANGUAGES,
		CODE_TYPER_MODES,
		CODE_TYPER_STATS_KEY,
		DEFAULT_CODE_TYPER_CONFIG,
		SURVIVAL_MAX_HEALTH,
		type CodeTyperConfig,
		type CodeTyperPersistedStats,
		type CodeTyperRunResult
	} from './types';
	import {
		backspace,
		createCodeTyperState,
		createDefaultPersistedStats,
		finishRun,
		getRemainingMs,
		getRunStats,
		handleTextInput,
		mergeRunIntoStats,
		normalizePersistedStats,
		resetRun,
		startRun,
		tick
	} from './codeTyperEngine';
	import {
		playBackspaceSound,
		playKeystrokeSound,
		playRunCompleteSound,
		playStreakMilestoneSound,
		playTypoSound
	} from './retroSound';

	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId, appId: _appId }: Props = $props();

	function loadStats(): CodeTyperPersistedStats {
		return normalizePersistedStats(
			wiraSave.getPreference<unknown>(CODE_TYPER_STATS_KEY, createDefaultPersistedStats())
		);
	}

	let config = $state<CodeTyperConfig>({ ...DEFAULT_CODE_TYPER_CONFIG });
	// svelte-ignore state_referenced_locally
	let engine = $state(createCodeTyperState(config));
	let persisted = $state<CodeTyperPersistedStats>(loadStats());
	let nowMs = $state(Date.now());
	let lastResult = $state<CodeTyperRunResult | null>(null);
	// svelte-ignore state_referenced_locally
	let leaderboardName = $state(persisted.leaderboardName || getPlayerName());
	let inputEl = $state<HTMLInputElement | null>(null);
	let arenaFeedback = $state<'none' | 'typo' | 'success'>('none');
	let lastHitIndex = $state<number | null>(null);
	let lastHitType = $state<'correct' | 'incorrect' | null>(null);
	let milestoneBanner = $state<number | null>(null);
	let feedbackTimer: ReturnType<typeof setTimeout> | null = null;
	let milestoneTimer: ReturnType<typeof setTimeout> | null = null;

	function triggerArenaFeedback(type: 'typo' | 'success', durationMs = 220) {
		arenaFeedback = 'none';
		if (feedbackTimer) clearTimeout(feedbackTimer);
		requestAnimationFrame(() => {
			arenaFeedback = type;
			feedbackTimer = setTimeout(() => {
				arenaFeedback = 'none';
			}, durationMs);
		});
	}

	function triggerMilestone(streak: number) {
		milestoneBanner = streak;
		if (milestoneTimer) clearTimeout(milestoneTimer);
		milestoneTimer = setTimeout(() => {
			milestoneBanner = null;
		}, 950);
	}

	$effect(() => {
		const name = getPlayerName();
		if (!leaderboardName || leaderboardName === 'User') {
			leaderboardName = name;
		}
	});

	const liveStats = $derived(getRunStats(engine, nowMs));
	const remainingMs = $derived(getRemainingMs(engine, nowMs));
	const healthPct = $derived(Math.max(0, Math.min(100, (engine.health / SURVIVAL_MAX_HEALTH) * 100)));
	const isRunning = $derived(engine.phase === 'running');
	const isFinished = $derived(engine.phase === 'finished');

	const targetChars = $derived(engine.target.split(''));
	const typedChars = $derived(engine.typed.split(''));

	function saveStats(next: CodeTyperPersistedStats) {
		persisted = next;
		wiraSave.setPreference(CODE_TYPER_STATS_KEY, next);
	}

	function getCaseIdForConfig(cfg: CodeTyperConfig): string {
		const lang = cfg.language.toLowerCase();
		if (lang.includes('javascript')) return 'js-sprint';
		if (lang.includes('type')) return 'ts-strict';
		if (lang.includes('svelte')) return 'svelte-runes';
		return 'js-sprint';
	}

	function persistFinishedResult(reason: CodeTyperRunResult['finishedReason']) {
		if (lastResult) return lastResult;
		const result = finishRun(engine, reason, nowMs);
		lastResult = result;
		const isSuccess = reason !== 'health' && result.accuracy >= 60;
		playRunCompleteSound(isSuccess);
		if (isSuccess) triggerArenaFeedback('success', 450);
		saveStats(mergeRunIntoStats(persisted, engine.config, result, leaderboardName));

		if (result.score > 0) {
			const playerName = leaderboardName.trim() || getPlayerName();
			const timeSec = Math.max(2, Math.round(result.elapsedMs / 1000));
			void submitArcadeScore({
				playerName,
				appId: 'code-typer',
				caseId: getCaseIdForConfig(engine.config),
				score: result.score,
				timeSeconds: timeSec,
				metrics: {
					wpm: Math.round(result.wpm),
					accuracy: Math.round(result.accuracy),
					language: engine.config.language,
					mode: engine.config.mode,
					difficulty: engine.config.difficulty
				}
			});
		}

		return result;
	}

	function ensureTick() {
		if (engine.phase !== 'running') return;
		const next = tick(engine, Date.now());
		if (next !== engine) {
			engine = next;
			nowMs = Date.now();
			if (engine.phase === 'finished') {
				persistFinishedResult(engine.finishedReason ?? 'timer');
			}
		}
	}

	onMount(() => {
		const interval = setInterval(() => {
			nowMs = Date.now();
			ensureTick();
		}, 100);

		const onReset = (event: Event) => {
			const detail = (event as CustomEvent<{ windowId?: string }>).detail;
			if (detail?.windowId && detail.windowId !== windowId) return;
			const fresh = createDefaultPersistedStats();
			saveStats(fresh);
			leaderboardName = '';
			lastResult = null;
			engine = createCodeTyperState(config);
		};

		window.addEventListener('code-typer-reset', onReset as EventListener);
		inputEl?.focus();
		return () => {
			clearInterval(interval);
			window.removeEventListener('code-typer-reset', onReset as EventListener);
		};
	});

	function rerollRun() {
		lastResult = null;
		lastHitIndex = null;
		lastHitType = null;
		milestoneBanner = null;
		arenaFeedback = 'none';
		engine = resetRun(engine, Math.random, config);
		nowMs = Date.now();
		inputEl?.focus();
	}

	function changeConfig(next: Partial<CodeTyperConfig>) {
		config = { ...config, ...next };
		rerollRun();
	}

	function submitInput(value: string) {
		if (!value) return;
		const prevStreak = engine.streak;
		const res = handleTextInput(engine, value, Date.now());
		engine = res.state;
		nowMs = Date.now();

		if (res.accepted) {
			lastHitIndex = Math.max(0, engine.cursor - 1);
			lastHitType = res.isCorrect ? 'correct' : 'incorrect';

			if (res.isCorrect) {
				playKeystrokeSound(engine.streak, value.includes('\n'));
				if (engine.streak > prevStreak && engine.streak >= 15 && engine.streak % 15 === 0) {
					playStreakMilestoneSound(engine.streak);
					triggerMilestone(engine.streak);
				}
			} else {
				playTypoSound();
				triggerArenaFeedback('typo', 260);
			}
		}

		if (engine.phase === 'finished') {
			persistFinishedResult(engine.finishedReason ?? 'completed');
		}
	}

	function handleInput(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const value = target.value;
		target.value = '';
		submitInput(value);
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Backspace') {
			event.preventDefault();
			if (engine.cursor > 0 && engine.phase !== 'finished') {
				playBackspaceSound();
				lastHitIndex = null;
				lastHitType = null;
			}
			engine = backspace(engine, Date.now());
			nowMs = Date.now();
			return;
		}
		if (event.key === 'Enter') {
			event.preventDefault();
			submitInput('\n');
			return;
		}
		if (event.key === 'Tab') {
			event.preventDefault();
			inputEl?.focus();
		}
	}

	// Leaderboard submission is handled automatically in persistFinishedResult().

	function formatTime(ms: number | null): string {
		if (ms === null) return '∞';
		const total = Math.ceil(ms / 1000);
		const m = Math.floor(total / 60);
		const s = total % 60;
		return `${m}:${String(s).padStart(2, '0')}`;
	}

	function charStatus(index: number): 'pending' | 'correct' | 'incorrect' | 'active' {
		if (index < typedChars.length) {
			return typedChars[index] === targetChars[index] ? 'correct' : 'incorrect';
		}
		if (index === typedChars.length && engine.phase !== 'finished') return 'active';
		return 'pending';
	}
</script>

<div
	class="flex h-full flex-col bg-[#ECE9D8] text-[12px] text-[#222]"
	data-testid="code-typer-root-{windowId}"
>
	<div class="border-b border-[#ACA899] bg-[#F3F1E7] px-2 py-1.5">
		<div class="flex flex-wrap items-end gap-2" data-testid="code-typer-config-bar-{windowId}">
			<label class="flex flex-col gap-0.5">
				<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">{localeStore.t.codeTyper.language}</span>
				<select
					class="xp-input h-6 border border-[#7F9DB9] bg-white px-1 text-[12px]"
					data-testid="code-typer-language-{windowId}"
					value={config.language}
					onchange={(e) => changeConfig({ language: (e.currentTarget as HTMLSelectElement).value as CodeTyperConfig['language'] })}
					disabled={isRunning}
				>
					{#each CODE_TYPER_LANGUAGES as language}
						<option value={language}>{language}</option>
					{/each}
				</select>
			</label>

			<label class="flex flex-col gap-0.5">
				<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">{localeStore.t.codeTyper.difficulty}</span>
				<select
					class="xp-input h-6 border border-[#7F9DB9] bg-white px-1 text-[12px]"
					data-testid="code-typer-difficulty-{windowId}"
					value={config.difficulty}
					onchange={(e) => changeConfig({ difficulty: (e.currentTarget as HTMLSelectElement).value as CodeTyperConfig['difficulty'] })}
					disabled={isRunning}
				>
					{#each CODE_TYPER_DIFFICULTIES as difficulty}
						<option value={difficulty}>
							{difficulty === 'Novice'
								? localeStore.t.codeTyper.novice
								: difficulty === 'Intermediate'
									? localeStore.t.codeTyper.intermediate
									: localeStore.t.codeTyper.hardcore}
						</option>
					{/each}
				</select>
			</label>

			<label class="flex flex-col gap-0.5">
				<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">{localeStore.t.codeTyper.mode}</span>
				<select
					class="xp-input h-6 border border-[#7F9DB9] bg-white px-1 text-[12px]"
					data-testid="code-typer-mode-{windowId}"
					value={config.mode}
					onchange={(e) => changeConfig({ mode: (e.currentTarget as HTMLSelectElement).value as CodeTyperConfig['mode'] })}
					disabled={isRunning}
				>
					{#each CODE_TYPER_MODES as mode}
						<option value={mode}>
							{mode === '30s Sprint'
								? localeStore.t.codeTyper.sprint30s
								: mode === '60s Sprint'
									? localeStore.t.codeTyper.sprint60s
									: localeStore.t.codeTyper.survival}
						</option>
					{/each}
				</select>
			</label>

			<div class="ml-auto flex items-center gap-2">
				{#if config.mode === 'Survival'}
					<div class="flex flex-col gap-0.5" data-testid="code-typer-health-{windowId}">
						<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">{localeStore.t.codeTyper.health}</span>
						<div class="h-4 w-28 border border-[#7F9DB9] bg-white p-[1px]">
							<div class="h-full bg-gradient-to-r from-[#d94141] to-[#ef6b6b]" style="width: {healthPct}%"></div>
						</div>
					</div>
				{:else}
					<div class="flex flex-col gap-0.5 text-right">
						<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">{localeStore.t.codeTyper.time}</span>
						<span class="font-mono text-[13px] font-bold" data-testid="code-typer-timer-{windowId}">{formatTime(remainingMs)}</span>
					</div>
				{/if}

				<button
					type="button"
					class="xp-btn px-3 py-1 text-[12px] font-semibold"
					data-testid="code-typer-reroll-{windowId}"
					title="Load a new code snippet"
					onclick={rerollRun}
				>
					{isFinished ? localeStore.t.codeTyper.newRunBtn : (localeStore.current === 'id' ? 'Acak Ulang' : 'Reroll')}
				</button>
			</div>
		</div>
	</div>

	<div class="flex items-center gap-4 border-b border-[#ACA899] bg-[#ECE9D8] px-2 py-1 font-mono text-[12px]">
		<div>{localeStore.t.codeTyper.wpm}: <strong data-testid="code-typer-wpm-{windowId}">{liveStats.wpm.toFixed(1)}</strong></div>
		<div>{localeStore.t.codeTyper.accuracy}: <strong data-testid="code-typer-accuracy-{windowId}">{liveStats.accuracy.toFixed(1)}%</strong></div>
		<div class="text-[#555]">{localeStore.t.codeTyper.typos}: <span data-testid="code-typer-typos-{windowId}">{liveStats.typos}</span></div>
		<div class="flex items-center gap-1" data-testid="code-typer-streak-{windowId}">
			<span class="text-[#555]">Combo:</span>
			<strong
				class="inline-block transition-transform duration-100 {liveStats.streak >= 30
					? 'text-[#d97706]'
					: liveStats.streak >= 15
						? 'text-[#0a246a]'
						: 'text-[#222]'}"
			>
				{liveStats.streak}x
			</strong>
		</div>
		<div class="ml-auto text-[#555]">{localeStore.t.codeTyper.xp}: <span data-testid="code-typer-total-xp-{windowId}">{persisted.totalXp}</span></div>
	</div>

	<div class="flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2">
		<div
			class="relative min-h-[180px] flex-1 border bg-white p-3 font-mono text-[13px] leading-6 shadow-inner transition-colors duration-150 {arenaFeedback === 'typo'
				? 'ct-shake border-[#ef4444] bg-[#fff5f5]'
				: arenaFeedback === 'success'
					? 'border-[#16a34a] bg-[#f0fdf4]'
					: 'border-[#7F9DB9]'}"
			data-testid="code-typer-arena-{windowId}"
			role="button"
			tabindex="0"
			onclick={() => inputEl?.focus()}
			onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputEl?.focus(); }}
		>
			{#if milestoneBanner !== null}
				<div
					class="ct-milestone pointer-events-none absolute right-2 top-2 border border-[#0a246a] bg-[#FFFFE1] px-2 py-0.5 font-mono text-[11px] font-bold text-[#0a246a] shadow-sm"
				>
					{milestoneBanner}x STREAK!
				</div>
			{/if}

			<pre class="m-0 whitespace-pre-wrap break-words"><code>{#each targetChars as ch, i (i)}{@const status = charStatus(i)}{@const isJustHit = i === lastHitIndex}<span
							class="{ch === '\n' ? 'inline' : 'inline-block'} rounded-[1px] {status === 'correct'
								? 'text-[#16a34a]'
								: status === 'incorrect'
									? 'bg-[#ef4444] text-white'
									: status === 'active'
										? 'ct-caret border-b-2 border-[#0a246a] bg-[#dcecff]'
										: 'text-[#333]'} {isJustHit && lastHitType === 'correct'
								? 'ct-hit-ok'
								: isJustHit && lastHitType === 'incorrect'
									? 'ct-hit-err'
									: ''}">{ch === '\n' ? (status === 'active' ? '↵\n' : '\n') : ch}</span>{/each}</code></pre>
		</div>

		<input
			bind:this={inputEl}
			type="text"
			class="absolute h-0 w-0 opacity-0"
			aria-label="CodeTyper input"
			data-testid="code-typer-input-{windowId}"
			autocomplete="off"
			autocorrect="off"
			autocapitalize="off"
			spellcheck="false"
			oninput={handleInput}
			onkeydown={handleKeyDown}
		/>

		{#if !isRunning && !isFinished}
			<div class="border border-[#ACA899] bg-[#FFFFE1] px-2 py-1.5 text-[11px] text-[#444]" data-testid="code-typer-hint-{windowId}">
				{localeStore.t.codeTyper.startTypingHint}
			</div>
		{/if}

		{#if isFinished && lastResult}
			<div class="border border-[#ACA899] bg-white p-2 shadow-sm" data-testid="code-typer-results-{windowId}">
				<div class="mb-1 flex items-center justify-between gap-2">
					<span class="text-[13px] font-bold text-[#0a246a]">{localeStore.t.codeTyper.postRunCard}</span>
					<button
						type="button"
						class="xp-btn px-2.5 py-0.5 text-[11px] font-semibold"
						data-testid="code-typer-postrun-reroll-{windowId}"
						onclick={rerollRun}
					>
						{localeStore.t.codeTyper.newRunBtn}
					</button>
				</div>
				<div class="mb-2 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[12px] sm:grid-cols-4">
					<div>{localeStore.t.codeTyper.wpm}: <strong data-testid="code-typer-result-wpm-{windowId}">{lastResult.wpm.toFixed(1)}</strong></div>
					<div>{localeStore.t.codeTyper.accuracy}: <strong data-testid="code-typer-result-accuracy-{windowId}">{lastResult.accuracy.toFixed(1)}%</strong></div>
					<div>{localeStore.t.codeTyper.score}: <strong data-testid="code-typer-result-score-{windowId}">{lastResult.score}</strong></div>
					<div>{localeStore.t.codeTyper.xp}: <strong data-testid="code-typer-result-xp-{windowId}">+{lastResult.xpEarned}</strong></div>
				</div>

				<div class="border-t border-[#DDD] pt-2">
					<div class="mb-0.5 text-[11px] font-bold uppercase tracking-wide text-[#555]">{localeStore.t.codeTyper.codeBreakdown}</div>
					<p class="m-0 text-[12px] leading-5 text-[#333]" data-testid="code-typer-breakdown-{windowId}">
						{engine.snippet.breakdown}
					</p>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	@keyframes ct-shake {
		0%, 100% { transform: translateX(0); }
		20% { transform: translateX(-4px); }
		40% { transform: translateX(4px); }
		60% { transform: translateX(-3px); }
		80% { transform: translateX(2px); }
	}

	@keyframes ct-hit-ok {
		0% { background-color: #bbf7d0; transform: translateY(-1px); }
		100% { background-color: transparent; transform: translateY(0); }
	}

	@keyframes ct-hit-err {
		0% { transform: scale(1.18); }
		100% { transform: scale(1); }
	}

	@keyframes ct-caret {
		0%, 100% { background-color: #dcecff; }
		50% { background-color: #b6d8ff; }
	}

	@keyframes ct-milestone {
		0% { opacity: 0; transform: translateY(4px) scale(0.95); }
		20% { opacity: 1; transform: translateY(0) scale(1); }
		80% { opacity: 1; transform: translateY(0); }
		100% { opacity: 0; transform: translateY(-4px); }
	}

	.ct-shake {
		animation: ct-shake 0.24s ease-in-out;
	}

	.ct-hit-ok {
		animation: ct-hit-ok 0.18s ease-out;
	}

	.ct-hit-err {
		animation: ct-hit-err 0.18s ease-out;
	}

	.ct-caret {
		animation: ct-caret 1s ease-in-out infinite;
	}

	.ct-milestone {
		animation: ct-milestone 0.95s ease-out forwards;
	}
</style>
