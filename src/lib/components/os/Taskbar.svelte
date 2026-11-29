<script lang="ts">
	import { getAppById } from '$lib/apps/registry';
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { systemState } from '$lib/stores/systemState.svelte';
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';

	function formatTime(date: Date): string {
		const hours = String(date.getHours()).padStart(2, '0');
		const minutes = String(date.getMinutes()).padStart(2, '0');
		return `${hours}:${minutes}`;
	}

	let clockText = $state(formatTime(new Date()));

	$effect(() => {
		clockText = formatTime(new Date());
		const timer = setInterval(() => {
			clockText = formatTime(new Date());
		}, 1000);

		return () => clearInterval(timer);
	});
</script>

<footer
	data-testid="taskbar"
	class="h-10 shrink-0 w-full xp-taskbar pr-0 pl-0 flex items-center justify-between gap-2 select-none z-[1000]"
>
	<button
		type="button"
		data-testid="start-button"
		data-start-toggle="true"
		aria-expanded={systemState.isStartMenuOpen}
		class="h-full pl-3 pr-4 rounded-r-[12px] text-sm font-bold italic text-white flex items-center gap-2 cursor-pointer shrink-0 xp-title-text-shadow {systemState.isStartMenuOpen
			? 'xp-start-btn-open'
			: 'xp-start-btn'}"
		onclick={() => systemState.toggleStartMenu()}
	>
		<XpIcon name="windows" class="w-4 h-4 text-white drop-shadow" />
		<span>Start</span>
	</button>

	<div class="flex-1 flex items-center gap-1 overflow-x-auto min-w-0 px-1">
		{#each windowManager.windows as win (win.id)}
			{@const isFocused = windowManager.activeWindowId === win.id && !win.isMinimized}
			{@const appDef = getAppById(win.appId)}
			<button
				type="button"
				data-testid="taskbar-tab-{win.id}"
				data-active={isFocused}
				class="h-7 px-2.5 rounded-[3px] border text-xs max-w-[180px] flex items-center gap-1.5 cursor-pointer {isFocused
					? 'bg-[#1942A7] border-[#0E2B7A] font-semibold text-white shadow-[inset_1px_1px_2px_rgba(0,0,0,0.45)]'
					: win.isMinimized
						? 'bg-[#2C66D5]/85 border-[#194BB2] text-white/80 italic hover:bg-[#3B7AE8]'
						: 'bg-[#3C81F3] border-[#1A51BA] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-[#5293FA]'}"
				onclick={() => {
					windowManager.activateOrMinimizeFromTaskbar(win.id);
					systemState.closeStartMenu();
				}}
			>
				{#if appDef?.iconName}
					<XpIcon name={appDef.iconName} class="w-3.5 h-3.5 shrink-0" />
				{/if}
				<span class="truncate">{win.title}</span>
			</button>
		{/each}
	</div>

	<div
		class="h-full shrink-0 xp-tray pl-3 pr-3 flex items-center gap-2 text-xs text-white"
	>
		{#if wiraSave.toastMessage}
			<span
				data-testid="save-toast"
				class="border border-black bg-[#FFFFE1] px-2 py-0.5 text-[11px] text-black rounded-[3px] shadow-md"
			>
				{wiraSave.toastMessage}
			</span>
		{/if}
		<time data-testid="system-clock" class="font-medium xp-title-text-shadow">{clockText}</time>
	</div>
</footer>
