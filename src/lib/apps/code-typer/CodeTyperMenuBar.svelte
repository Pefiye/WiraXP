<script lang="ts">
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { CODE_TYPER_STATS_KEY, createDefaultPersistedStats } from './codeTyperEngine';

	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId, appId: _appId }: Props = $props();

	let menuOpen = $state(false);
	let confirmingReset = $state(false);

	function toggleMenu(e: MouseEvent) {
		e.stopPropagation();
		menuOpen = !menuOpen;
		if (!menuOpen) confirmingReset = false;
	}

	function closeMenu() {
		menuOpen = false;
		confirmingReset = false;
	}

	function handleConfirmReset(e: MouseEvent) {
		e.stopPropagation();
		wiraSave.setPreference(CODE_TYPER_STATS_KEY, createDefaultPersistedStats());
		window.dispatchEvent(new CustomEvent('code-typer-reset', { detail: { windowId } }));
		closeMenu();
	}
</script>

<svelte:window onclick={closeMenu} />

<div class="relative flex items-center gap-1 text-xs text-neutral-900 select-none">
	<button
		type="button"
		onclick={toggleMenu}
		data-testid="code-typer-menu-game-{windowId}"
		class="px-1.5 py-0.5 cursor-default {menuOpen
			? 'bg-[#316AC5] text-white'
			: 'hover:bg-[#316AC5] hover:text-white'}"
	>
		{localeStore.t.codeTyper.gameMenu}
	</button>

	{#if menuOpen}
		<div
			role="menu"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => {
				if (e.key === 'Escape') closeMenu();
			}}
			tabindex="-1"
			data-testid="code-typer-menu-dropdown-{windowId}"
			class="absolute left-0 top-full mt-0.5 z-50 min-w-[190px] bg-white border border-[#ACA899] shadow-[2px_2px_4px_rgba(0,0,0,0.25)] py-1"
		>
			{#if !confirmingReset}
				<button
					type="button"
					role="menuitem"
					onclick={(e) => {
						e.stopPropagation();
						confirmingReset = true;
					}}
					data-testid="code-typer-reset-progress-btn"
					class="w-full text-left px-3 py-1 text-xs text-neutral-900 hover:bg-[#316AC5] hover:text-white cursor-pointer"
				>
					{localeStore.t.codeTyper.resetProgress}
				</button>
			{:else}
				<div class="px-2.5 py-1.5 flex flex-col gap-1.5 bg-[#FFFFE1] border-y border-[#ACA899]/50">
					<span class="text-[11px] font-semibold text-neutral-900">
						{localeStore.t.codeTyper.confirmResetTitle}
					</span>
					<div class="flex items-center gap-1.5">
						<button
							type="button"
							onclick={handleConfirmReset}
							data-testid="code-typer-confirm-reset-btn"
							class="xp-btn px-2 py-0.5 text-[11px] font-bold text-red-700 cursor-pointer"
						>
							{localeStore.t.codeTyper.confirmBtn}
						</button>
						<button
							type="button"
							onclick={(e) => {
								e.stopPropagation();
								confirmingReset = false;
							}}
							class="xp-btn px-2 py-0.5 text-[11px] text-neutral-800 cursor-pointer"
						>
							{localeStore.t.codeTyper.cancelBtn}
						</button>
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>
