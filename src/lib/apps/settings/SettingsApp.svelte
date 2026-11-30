<script lang="ts">
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { DEFAULT_USER_NAME, USER_NAME_STORAGE_KEY } from '$lib/constants/desktop';
	import { soundStore } from '$lib/stores/sound.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import type { AppComponentProps } from '$lib/types/os';

	interface Props extends Partial<AppComponentProps> {}

	let { windowId = '', appId = 'settings' }: Props = $props();

	let userName = $state(wiraSave.getPreference<string>(USER_NAME_STORAGE_KEY, DEFAULT_USER_NAME));
	let isInputFocused = $state(false);
	let saveFeedback = $state('');
	let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

	$effect(() => {
		const storedName = wiraSave.getPreference<string>(USER_NAME_STORAGE_KEY, DEFAULT_USER_NAME);
		if (!isInputFocused) {
			userName = storedName;
		}
	});

	function commitUserName(persistImmediately = true) {
		const trimmed = userName.trim();
		const finalName = trimmed || DEFAULT_USER_NAME;
		userName = finalName;
		wiraSave.setPreference(USER_NAME_STORAGE_KEY, finalName);
		if (persistImmediately) {
			wiraSave.flushNow();
			showFeedback('Saved');
		}
	}

	function handleInput(e: Event) {
		const target = e.target as HTMLInputElement;
		userName = target.value;
		const trimmed = userName.trim();
		if (trimmed) {
			wiraSave.setPreference(USER_NAME_STORAGE_KEY, trimmed);
		}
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
	<h2 class="text-xs font-mono text-neutral-600 uppercase tracking-wider">Settings</h2>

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
					User Name
				</label>
				<p class="text-xs text-neutral-500">Change your display name on the Start Menu and Lock Screen.</p>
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
				placeholder="User"
				class="flex-1 border border-[#7F9DB9] bg-white px-2.5 py-1 text-xs text-neutral-900 focus:outline-none focus:border-[#003C74]"
			/>
			<button
				type="submit"
				data-testid="settings-username-save"
				class="xp-btn px-3 py-1 text-xs text-neutral-900 cursor-pointer shrink-0 font-medium"
			>
				Apply
			</button>
		</form>

		{#if saveFeedback}
			<p class="text-xs text-[#287f20] font-medium" data-testid="settings-username-feedback">
				{saveFeedback}
			</p>
		{/if}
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
			<span class="font-mono text-xs">Sound Effects</span>
		</label>
		<p class="text-xs text-neutral-500">Toggle application sound effects on or off.</p>
	</div>

	<p class="text-xs text-neutral-500 italic">
		Preferences are saved automatically.
	</p>
</div>
