<script lang="ts">
	import { onMount } from 'svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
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
		return () => {
			clearInterval(interval);
			window.removeEventListener('code-typer-reset', onReset as EventListener);
		};
	});

	function startOrFocus() {
		if (engine.phase === 'finished') {
			lastResult = null;
			engine = createCodeTyperState(config);
		}
		if (engine.phase === 'idle') {
			engine = startRun(engine, Date.now());
		}
		nowMs = Date.now();
		inputEl?.focus();
	}

	function changeConfig(next: Partial<CodeTyperConfig>) {
		config = { ...config, ...next };
		lastResult = null;
		engine = resetRun(engine, Math.random, config);
		nowMs = Date.now();
	}

	function submitInput(value: string) {
		if (!value) return;
		const res = handleTextInput(engine, value, Date.now());
		engine = res.state;
		nowMs = Date.now();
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

	function submitLeaderboard() {
		const name = leaderboardName.trim().slice(0, 24);
		if (!name || !lastResult) return;
		leaderboardName = name;
		setPlayerName(name);
		saveStats(mergeRunIntoStats(persisted, engine.config, lastResult, name));

		if (lastResult.score > 0) {
			const timeSec = Math.max(2, Math.round(lastResult.elapsedMs / 1000));
			void submitArcadeScore({
				playerName: name,
				appId: 'code-typer',
				caseId: getCaseIdForConfig(engine.config),
				score: lastResult.score,
				timeSeconds: timeSec,
				metrics: {
					wpm: Math.round(lastResult.wpm),
					accuracy: Math.round(lastResult.accuracy),
					language: engine.config.language,
					mode: engine.config.mode,
					difficulty: engine.config.difficulty
				}
			});
		}
	}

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
				<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">Language</span>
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
				<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">Difficulty</span>
				<select
					class="xp-input h-6 border border-[#7F9DB9] bg-white px-1 text-[12px]"
					data-testid="code-typer-difficulty-{windowId}"
					value={config.difficulty}
					onchange={(e) => changeConfig({ difficulty: (e.currentTarget as HTMLSelectElement).value as CodeTyperConfig['difficulty'] })}
					disabled={isRunning}
				>
					{#each CODE_TYPER_DIFFICULTIES as difficulty}
						<option value={difficulty}>{difficulty}</option>
					{/each}
				</select>
			</label>

			<label class="flex flex-col gap-0.5">
				<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">Mode</span>
				<select
					class="xp-input h-6 border border-[#7F9DB9] bg-white px-1 text-[12px]"
					data-testid="code-typer-mode-{windowId}"
					value={config.mode}
					onchange={(e) => changeConfig({ mode: (e.currentTarget as HTMLSelectElement).value as CodeTyperConfig['mode'] })}
					disabled={isRunning}
				>
					{#each CODE_TYPER_MODES as mode}
						<option value={mode}>{mode}</option>
					{/each}
				</select>
			</label>

			<div class="ml-auto flex items-center gap-2">
				{#if config.mode === 'Survival'}
					<div class="flex flex-col gap-0.5" data-testid="code-typer-health-{windowId}">
						<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">Health</span>
						<div class="h-4 w-28 border border-[#7F9DB9] bg-white p-[1px]">
							<div class="h-full bg-gradient-to-r from-[#d94141] to-[#ef6b6b]" style="width: {healthPct}%"></div>
						</div>
					</div>
				{:else}
					<div class="flex flex-col gap-0.5 text-right">
						<span class="text-[10px] font-bold uppercase tracking-wide text-[#555]">Time</span>
						<span class="font-mono text-[13px] font-bold" data-testid="code-typer-timer-{windowId}">{formatTime(remainingMs)}</span>
					</div>
				{/if}
			</div>
		</div>
	</div>

	<div class="flex items-center gap-4 border-b border-[#ACA899] bg-[#ECE9D8] px-2 py-1 font-mono text-[12px]">
		<div>WPM: <strong data-testid="code-typer-wpm-{windowId}">{liveStats.wpm.toFixed(1)}</strong></div>
		<div>Accuracy: <strong data-testid="code-typer-accuracy-{windowId}">{liveStats.accuracy.toFixed(1)}%</strong></div>
		<div class="text-[#555]">Typos: <span data-testid="code-typer-typos-{windowId}">{liveStats.typos}</span></div>
		<div class="ml-auto text-[#555]">XP: <span data-testid="code-typer-total-xp-{windowId}">{persisted.totalXp}</span></div>
	</div>

	<div class="flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-2">
		<div
			class="min-h-[180px] flex-1 border border-[#7F9DB9] bg-white p-3 font-mono text-[13px] leading-6 shadow-inner"
			data-testid="code-typer-arena-{windowId}"
			role="button"
			tabindex="0"
			onclick={() => inputEl?.focus()}
			onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputEl?.focus(); }}
		>
			<pre class="m-0 whitespace-pre-wrap break-words"><code>{#each targetChars as ch, i (i)}{@const status = charStatus(i)}<span
							class={status === 'correct'
								? 'text-[#16a34a]'
								: status === 'incorrect'
									? 'bg-[#ef4444] text-white'
									: status === 'active'
										? 'border-b-2 border-[#0a246a] bg-[#dcecff]'
										: 'text-[#333]'}>{ch === '\n' ? '\n' : ch}</span>{/each}</code></pre>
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
				Click the code area and start typing. Typing begins on your first key. On Enter, leading spaces/tabs are auto-inserted.
			</div>
		{/if}

		{#if isFinished && lastResult}
			<div class="border border-[#ACA899] bg-white p-2 shadow-sm" data-testid="code-typer-results-{windowId}">
				<div class="mb-1 text-[13px] font-bold text-[#0a246a]">Post-Run Educational Card</div>
				<div class="mb-2 grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[12px] sm:grid-cols-4">
					<div>WPM: <strong data-testid="code-typer-result-wpm-{windowId}">{lastResult.wpm.toFixed(1)}</strong></div>
					<div>Accuracy: <strong data-testid="code-typer-result-accuracy-{windowId}">{lastResult.accuracy.toFixed(1)}%</strong></div>
					<div>Score: <strong data-testid="code-typer-result-score-{windowId}">{lastResult.score}</strong></div>
					<div>XP: <strong data-testid="code-typer-result-xp-{windowId}">+{lastResult.xpEarned}</strong></div>
				</div>

				<div class="border-t border-[#DDD] pt-2">
					<div class="mb-0.5 text-[11px] font-bold uppercase tracking-wide text-[#555]">Code Breakdown</div>
					<p class="m-0 text-[12px] leading-5 text-[#333]" data-testid="code-typer-breakdown-{windowId}">
						{engine.snippet.breakdown}
					</p>
				</div>
			</div>
		{/if}
	</div>
</div>
