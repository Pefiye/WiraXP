<script lang="ts">
	import { getAppById } from '$lib/apps/registry';
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { systemState } from '$lib/stores/systemState.svelte';
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';

	function formatTime(date: Date): string {
		const hours = String(date.getHours()).padStart(2, '0');
		const minutes = String(date.getMinutes()).padStart(2, '0');
		return `${hours}:${minutes}`;
	}

	const MIN_TAB_WIDTH = 100;
	const TAB_GAP = 4;
	const PAGER_RESERVE = 22;

	let clockText = $state(formatTime(new Date()));
	let tabsAreaEl: HTMLDivElement | undefined = $state();
	let areaWidth = $state(0);
	let currentPage = $state(0);
	let lastActiveId: string | null = null;

	$effect(() => {
		clockText = formatTime(new Date());
		const timer = setInterval(() => {
			clockText = formatTime(new Date());
		}, 1000);

		return () => clearInterval(timer);
	});

	$effect(() => {
		if (!tabsAreaEl) return;
		areaWidth = tabsAreaEl.clientWidth;
		const observer = new ResizeObserver((entries) => {
			for (const entry of entries) {
				areaWidth = entry.contentRect.width;
			}
		});
		observer.observe(tabsAreaEl);
		return () => observer.disconnect();
	});

	const totalTabs = $derived(windowManager.windows.length);
	const neededMinWidth = $derived(
		totalTabs * MIN_TAB_WIDTH + Math.max(0, totalTabs - 1) * TAB_GAP
	);
	const hasOverflow = $derived(areaWidth > 0 && totalTabs > 1 && neededMinWidth > areaWidth);
	const tabsPerPage = $derived.by(() => {
		if (!hasOverflow) return Math.max(1, totalTabs);
		const effectiveWidth = Math.max(MIN_TAB_WIDTH, areaWidth - PAGER_RESERVE);
		return Math.max(1, Math.floor((effectiveWidth + TAB_GAP) / (MIN_TAB_WIDTH + TAB_GAP)));
	});
	const totalPages = $derived(Math.max(1, Math.ceil(totalTabs / tabsPerPage)));
	const safePage = $derived(Math.min(currentPage, totalPages - 1));
	const visibleWindows = $derived(
		hasOverflow
			? windowManager.windows.slice(safePage * tabsPerPage, (safePage + 1) * tabsPerPage)
			: windowManager.windows
	);

	$effect(() => {
		if (currentPage > totalPages - 1) {
			currentPage = Math.max(0, totalPages - 1);
		}
	});

	$effect(() => {
		const activeId = windowManager.activeWindowId;
		if (activeId && activeId !== lastActiveId) {
			lastActiveId = activeId;
			const idx = windowManager.windows.findIndex((w) => w.id === activeId);
			if (idx !== -1 && hasOverflow) {
				currentPage = Math.floor(idx / tabsPerPage);
			}
		} else if (!activeId) {
			lastActiveId = null;
		}
	});

	function handleWheel(event: WheelEvent) {
		if (!hasOverflow) return;
		if (event.deltaY > 0 && safePage < totalPages - 1) {
			currentPage = safePage + 1;
		} else if (event.deltaY < 0 && safePage > 0) {
			currentPage = safePage - 1;
		}
	}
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
		<span>{localeStore.t.os.start}</span>
	</button>

	<div
		bind:this={tabsAreaEl}
		onwheel={handleWheel}
		class="flex-1 flex items-center gap-1 overflow-hidden min-w-0"
	>
		<div class="flex-1 flex items-center gap-1 min-w-0 overflow-hidden">
			{#each visibleWindows as win (win.id)}
				{@const isFocused = windowManager.activeWindowId === win.id && !win.isMinimized}
				{@const appDef = getAppById(win.appId)}
				<button
					type="button"
					data-testid="taskbar-tab-{win.id}"
					data-active={isFocused}
					class="h-7 px-2.5 rounded-[3px] border text-xs flex-1 min-w-0 max-w-[180px] flex items-center gap-1.5 cursor-pointer {isFocused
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
					<span class="truncate">{appDef?.titleKey ? localeStore.t.apps[appDef.titleKey] : win.title}</span>
				</button>
			{/each}
		</div>

		{#if hasOverflow}
			<div class="flex flex-col justify-between h-7 w-[18px] shrink-0 gap-[1px]">
				<button
					type="button"
					data-testid="taskbar-page-up"
					aria-label="Previous taskbar row"
					disabled={safePage <= 0}
					onclick={() => (currentPage = Math.max(0, safePage - 1))}
					class="flex-1 w-full rounded-[2px] border border-[#1443A3] bg-[#3C81F3] hover:bg-[#5293FA] active:bg-[#1942A7] disabled:opacity-45 disabled:hover:bg-[#3C81F3] text-white flex items-center justify-center cursor-pointer disabled:cursor-default shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
				>
					<svg width="7" height="4" viewBox="0 0 7 4" fill="currentColor" aria-hidden="true">
						<path d="M3.5 0L7 4H0L3.5 0Z" />
					</svg>
				</button>
				<button
					type="button"
					data-testid="taskbar-page-down"
					aria-label="Next taskbar row"
					disabled={safePage >= totalPages - 1}
					onclick={() => (currentPage = Math.min(totalPages - 1, safePage + 1))}
					class="flex-1 w-full rounded-[2px] border border-[#1443A3] bg-[#3C81F3] hover:bg-[#5293FA] active:bg-[#1942A7] disabled:opacity-45 disabled:hover:bg-[#3C81F3] text-white flex items-center justify-center cursor-pointer disabled:cursor-default shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
				>
					<svg width="7" height="4" viewBox="0 0 7 4" fill="currentColor" aria-hidden="true">
						<path d="M3.5 4L0 0H7L3.5 4Z" />
					</svg>
				</button>
			</div>
		{/if}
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
