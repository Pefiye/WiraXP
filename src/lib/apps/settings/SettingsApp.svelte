<script lang="ts">
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { soundStore } from '$lib/stores/sound.svelte';
	import { animationStore } from '$lib/stores/animation.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import type { Locale } from '$lib/i18n/types';
	import { getPlayerName, setPlayerName } from '$lib/utils/playerIdentity';
	import type { AppComponentProps } from '$lib/types/os';

	interface Props extends Partial<AppComponentProps> {}

	let { windowId = '', appId = 'settings' }: Props = $props();

	let userName = $state(getPlayerName());
	let isInputFocused = $state(false);
	let saveFeedback = $state('');
	let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

	$effect(() => {
		const storedName = getPlayerName();
		if (!isInputFocused) {
			userName = storedName;
		}
	});

	function commitUserName(persistImmediately = true) {
		userName = setPlayerName(userName);
		if (persistImmediately) {
			showFeedback(localeStore.t.settings.savedFeedback);
		}
	}

	function handleInput(e: Event) {
		const target = e.target as HTMLInputElement;
		userName = target.value;
	}

	function handleBlur() {
		isInputFocused = false;
		commitUserName(true);
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			commitUserName(true);
		}
	}

	function showFeedback(msg: string) {
		saveFeedback = msg;
		if (feedbackTimer) clearTimeout(feedbackTimer);
		feedbackTimer = setTimeout(() => {
			saveFeedback = '';
			feedbackTimer = null;
		}, 2000);
	}
</script>

<div class="flex flex-col gap-3 text-sm text-neutral-900">
	<h2 class="text-xs font-mono text-neutral-600 uppercase tracking-wider">{localeStore.t.settings.title}</h2>

	<!-- User Account Section -->
	<div class="flex flex-col gap-2.5 border border-[#ACA899] bg-white p-3">
		<div class="flex items-center gap-2.5">
			<div
				class="w-8 h-8 rounded-[4px] border border-[#0046D5]/40 bg-gradient-to-b from-[#EBF3FD] to-[#98C1F4] flex items-center justify-center text-[#1353B9] shrink-0"
			>
				<XpIcon name="person-fill" class="w-4 h-4" />
			</div>
			<div class="flex flex-col">
				<label for="settings-username" class="font-mono text-xs font-bold text-neutral-800">
					{localeStore.t.settings.userNameLabel}
				</label>
				<p class="text-xs text-neutral-500">{localeStore.t.settings.userNameDesc}</p>
			</div>
		</div>

		<form
			onsubmit={(e) => {
				e.preventDefault();
				commitUserName(true);
			}}
			class="flex items-center gap-2 mt-1"
		>
			<input
				id="settings-username"
				data-testid="settings-username-input"
				type="text"
				maxlength={24}
				bind:value={userName}
				onfocus={() => (isInputFocused = true)}
				oninput={handleInput}
				onblur={handleBlur}
				onkeydown={handleKeyDown}
				placeholder="GUEST-1234"
				class="flex-1 border border-[#7F9DB9] bg-white px-2.5 py-1 text-xs text-neutral-900 focus:outline-none focus:border-[#003C74]"
			/>
			<button
				type="submit"
				data-testid="settings-username-save"
				class="xp-btn px-3 py-1 text-xs text-neutral-900 cursor-pointer shrink-0 font-medium"
			>
				{localeStore.t.settings.applyBtn}
			</button>
		</form>

		{#if saveFeedback}
			<p class="text-xs text-[#287f20] font-medium" data-testid="settings-username-feedback">
				{saveFeedback}
			</p>
		{/if}
	</div>

	<!-- Language Selector Section -->
	<div class="flex items-center justify-between gap-4 border border-[#ACA899] bg-white p-3">
		<div>
			<label for="language-select" class="font-bold text-xs">
				{localeStore.t.settings.languageLabel}
			</label>
			<p class="text-[11px] text-gray-600">{localeStore.t.settings.languageDesc}</p>
		</div>
		<select
			id="language-select"
			data-testid="settings-language-select"
			value={localeStore.current}
			onchange={(e) => localeStore.setLocale(e.currentTarget.value as Locale)}
			class="border border-gray-400 bg-white px-2 py-1 text-xs cursor-pointer"
		>
			<option value="en">{localeStore.t.settings.english}</option>
			<option value="id">{localeStore.t.settings.indonesian}</option>
		</select>
	</div>

	<!-- Sound Effects Section -->
	<div class="flex items-center gap-3 border border-[#ACA899] bg-white p-3">
		<input
			id="sound-effects"
			data-testid="settings-sound-effects"
			type="checkbox"
			bind:checked={soundStore.soundEffectsEnabled}
			class="accent-[#003C74] w-4 h-4 cursor-pointer"
		/>
		<label class="cursor-pointer select-none" for="sound-effects">
			<span class="font-mono text-xs">{localeStore.t.settings.soundEffectsLabel}</span>
		</label>
		<p class="text-xs text-neutral-500">{localeStore.t.settings.soundEffectsDesc}</p>
	</div>

	<!-- Window Animations Section -->
	<div class="flex items-center gap-3 border border-[#ACA899] bg-white p-3">
		<input
			id="window-animations"
			data-testid="settings-window-animations"
			type="checkbox"
			checked={animationStore.animationsEnabled}
			onchange={(e) => {
				animationStore.animationsEnabled = e.currentTarget.checked;
			}}
			class="accent-[#003C74] w-4 h-4 cursor-pointer"
		/>
		<label class="cursor-pointer select-none" for="window-animations">
			<span class="font-mono text-xs">{localeStore.t.settings.windowAnimationsLabel}</span>
		</label>
		<p class="text-xs text-neutral-500">{localeStore.t.settings.windowAnimationsDesc}</p>
	</div>

	<p class="text-xs text-neutral-500 italic px-1">
		{localeStore.t.settings.autoSaveNotice}
	</p>
</div>
