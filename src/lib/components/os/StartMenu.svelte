<script lang="ts">
	import { getAppById, getStartMenuApps } from '$lib/apps/registry';
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { getPlayerName } from '$lib/utils/playerIdentity';
	import { systemState } from '$lib/stores/systemState.svelte';
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import { animationStore } from '$lib/stores/animation.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { fly } from 'svelte/transition';

	let menuEl: HTMLElement | undefined = $state();
	const startMenuApps = $derived(getStartMenuApps());

	const userName = $derived(getPlayerName());

	$effect(() => {
		function handleOutsidePointerDown(e: PointerEvent) {
			const target = e.target as HTMLElement | null;
			if (!target) return;
			if (menuEl?.contains(target)) return;
			if (target.closest('[data-start-toggle="true"]')) return;
			systemState.closeStartMenu();
		}

		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				systemState.closeStartMenu();
			}
		}

		window.addEventListener('pointerdown', handleOutsidePointerDown, true);
		window.addEventListener('keydown', handleKeyDown);

		return () => {
			window.removeEventListener('pointerdown', handleOutsidePointerDown, true);
			window.removeEventListener('keydown', handleKeyDown);
		};
	});
</script>

<nav
	bind:this={menuEl}
	aria-label="Start Menu"
	data-testid="start-menu"
	transition:fly={{ y: 20, duration: animationStore.effectiveAnimationsEnabled ? 150 : 0, easing: (t) => 1 - Math.pow(1 - t, 3) }}
	class="fixed bottom-10 left-0 w-[340px] bg-white border-2 border-[#0046D5] rounded-t-[8px] shadow-[4px_4px_16px_rgba(0,0,0,0.45)] z-[1100] flex flex-col text-xs select-none text-neutral-900 overflow-hidden"
>
	<div
		class="xp-titlebar-active px-3 py-2.5 flex items-center gap-2.5 text-white font-bold text-sm xp-title-text-shadow border-b border-[#003DDC]"
	>
		<div
			class="w-10 h-10 rounded-[4px] border-2 border-white/85 bg-gradient-to-b from-[#EBF3FD] to-[#98C1F4] flex items-center justify-center text-[#1353B9] shadow-sm shrink-0"
		>
			<XpIcon name="person-fill" class="w-6 h-6" />
		</div>
		<span data-testid="start-menu-username">{userName}</span>
	</div>

	<div class="grid grid-cols-2 min-h-[180px] border-b border-[#95BDEE]">
		<div class="bg-white flex flex-col py-1.5">
			{#if startMenuApps.length > 0}
				{#each startMenuApps as app (app.appId)}
					<button
						type="button"
						data-testid="start-app-{app.appId}"
						class="w-full text-left px-2.5 py-2 hover:bg-[#316AC5] hover:text-white cursor-pointer flex items-center gap-2"
						onclick={() => {
							windowManager.openWindow(app);
							systemState.closeStartMenu();
						}}
					>
						<span
							class="w-7 h-7 rounded-[4px] border border-[#C2D9F7] bg-gradient-to-b from-white to-[#DCEBFC] flex items-center justify-center text-[#1353B9] shrink-0"
						>
							{#if app.iconName}
								<XpIcon name={app.iconName} class="w-4 h-4" />
							{:else}
								<span class="font-mono text-[10px] font-bold">{app.iconText}</span>
							{/if}
						</span>
						<span class="truncate font-medium">{app.titleKey ? localeStore.t.apps[app.titleKey] : app.title}</span>
					</button>
				{/each}
			{/if}
		</div>

		<div class="bg-[#D3E5FA] border-l border-[#95BDEE] flex flex-col py-1.5 text-[#0B2E6E]">
			<button
				type="button"
				data-testid="start-settings"
				class="w-full text-left px-2.5 py-2 hover:bg-[#316AC5] hover:text-white cursor-pointer flex items-center gap-2 font-medium"
				onclick={() => {
					const app = getAppById('settings');
					if (app) windowManager.openWindow(app);
					systemState.closeStartMenu();
				}}
			>
				<XpIcon name="gear-fill" class="w-4 h-4 shrink-0" />
				<span>{localeStore.t.os.settings}</span>
			</button>
			<button
				type="button"
				data-testid="start-leaderboard"
				class="w-full text-left px-2.5 py-2 hover:bg-[#316AC5] hover:text-white cursor-pointer flex items-center gap-2 font-medium"
				onclick={() => {
					const app = getAppById('leaderboard');
					if (app) windowManager.openWindow(app);
					systemState.closeStartMenu();
				}}
			>
				<XpIcon name="trophy-fill" class="w-4 h-4 shrink-0" />
				<span>{localeStore.t.os.leaderboard}</span>
			</button>
		</div>
	</div>

	<div class="xp-taskbar px-3 py-2 flex items-center justify-end border-t border-[#4B8CE6]">
		<button
			type="button"
			data-testid="start-logout"
			class="px-2.5 py-1 rounded-[4px] hover:bg-white/15 text-white font-semibold cursor-pointer flex items-center gap-1.5 xp-title-text-shadow"
			onclick={() => systemState.logOut()}
		>
			<span
				class="w-5 h-5 rounded-[3px] bg-gradient-to-b from-[#F9B13D] to-[#D97706] border border-white/70 flex items-center justify-center text-white"
			>
				<XpIcon name="box-arrow-right" class="w-3.5 h-3.5" />
			</span>
			<span>{localeStore.t.os.logOut}</span>
		</button>
	</div>
</nav>
