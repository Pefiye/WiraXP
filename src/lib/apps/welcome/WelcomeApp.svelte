<script lang="ts">
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { getAppById, getDesktopApps } from '$lib/apps/registry';
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';

	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId, appId }: Props = $props();

	type TabId = 'tour' | 'apps' | 'specs';
	let activeTab = $state<TabId>('tour');

	let showOnStartup = $state<boolean>(
		Boolean(wiraSave.getPreference('showWelcomeOnStartup', true))
	);

	function toggleStartupPreference(checked: boolean) {
		showOnStartup = checked;
		wiraSave.setPreference('showWelcomeOnStartup', checked);
	}

	function launchApp(targetAppId: string) {
		const targetApp = getAppById(targetAppId);
		if (targetApp) {
			windowManager.openWindow(targetApp);
		}
	}

	function dismiss() {
		windowManager.closeWindow(windowId);
	}

	// Pull live progress summaries from wiraSave preferences
	const appSummaries = $derived.by(() => {
		const logicStats = wiraSave.getPreference<{ solvedExperiments?: number[] }>(
			'logicLabStats',
			{}
		);
		const regexStats = wiraSave.getPreference<{ solvedCaseIds?: string[] }>(
			'regexDetectiveStats',
			{}
		);
		const typerStats = wiraSave.getPreference<{ totalRuns?: number; totalXp?: number }>(
			'codeTyperStats',
			{}
		);
		const conveyorStats = wiraSave.getPreference<Record<string, { bossDefeated?: boolean }>>(
			'conveyorAiStats',
			{}
		);
		const bossesDefeated = Object.values(conveyorStats ?? {}).filter(
			(m) => m?.bossDefeated
		).length;

		return {
			'logic-lab': {
				tagline: 'Wire binary logic gates & crack 20 vault circuits.',
				badge: `${logicStats?.solvedExperiments?.length ?? 0}/20 Solved`
			},
			'regex-detective': {
				tagline: 'Inspect forensic server logs using Regular Expressions.',
				badge: `${regexStats?.solvedCaseIds?.length ?? 0}/20 Cases`
			},
			'code-typer': {
				tagline: 'Test developer typing speed across 5 languages & Survival mode.',
				badge: `${typerStats?.totalXp ?? 0} XP`
			},
			'conveyor-ai': {
				tagline: 'Filter training data streams & defeat AI inference bosses.',
				badge: `${bossesDefeated}/3 Bosses`
			},
			notepad: {
				tagline: 'Classic plain-text editor with F5 timestamps & .txt export.',
				badge: 'Utility'
			}
		} as Record<string, { tagline: string; badge: string }>;
	});

	const launchableApps = $derived(
		getDesktopApps().filter((app) => app.appId !== appId)
	);

	const tourTips = [
		{
			icon: 'window-stack',
			title: 'Multitask with Classic Windows',
			body: 'Drag titlebars to move windows, double-click a titlebar to maximize, or use the taskbar tabs below to switch and minimize.'
		},
		{
			icon: 'mouse2-fill',
			title: 'Right-Click the Desktop',
			body: 'Right-click anywhere on the Bliss wallpaper to resize desktop icons (Small, Medium, Large), reset positions, or close all windows.'
		},
		{
			icon: 'floppy-fill',
			title: 'Automatic Local Save',
			body: 'Your icon layout, window bounds, sound settings, and game high scores save automatically to your browser.'
		}
	];
</script>

<div class="flex flex-col h-full bg-[#ECE9D8] text-neutral-900 select-none">
	<!-- Classic Windows XP Wizard Top Banner -->
	<div
		class="relative flex items-center justify-between px-5 py-3.5 text-white shrink-0 border-b border-[#003c74]"
		style="background: linear-gradient(135deg, #003399 0%, #1c5ed6 55%, #4a90f2 100%);"
	>
		<div class="flex flex-col gap-0.5 z-10">
			<div class="flex items-center gap-2">
				<span class="text-lg font-bold tracking-tight drop-shadow-sm">
					Welcome to Wira<span class="text-[#ff9933] italic">XP</span>
				</span>
				<span
					class="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/15 border border-white/25"
				>
					Professional
				</span>
			</div>
			<p class="text-xs text-blue-100">
				Interactive Desktop Environment &amp; Developer Arcade
			</p>
		</div>

		<div
			class="w-11 h-11 rounded-lg bg-white/15 border border-white/30 flex items-center justify-center shadow-inner shrink-0"
		>
			<XpIcon name="pc-display" class="w-6 h-6 text-white" />
		</div>
	</div>

	<!-- XP Property-Sheet Style Tabs -->
	<div class="flex items-end gap-1 px-3 pt-2 bg-[#ECE9D8] border-b border-[#919B9C] shrink-0">
		<button
			type="button"
			onclick={() => (activeTab = 'tour')}
			class="px-3 py-1.5 text-xs rounded-t border border-b-0 cursor-pointer transition-colors {activeTab ===
			'tour'
				? 'bg-[#F7F6F0] border-[#919B9C] font-semibold text-neutral-900 -mb-px pb-[7px] shadow-[inset_0_2px_0_#E68B2C]'
				: 'bg-[#E1DEC9] border-[#ACA899] text-neutral-700 hover:bg-[#EAE7D6]'}"
		>
			Quick Tour
		</button>
		<button
			type="button"
			onclick={() => (activeTab = 'apps')}
			class="px-3 py-1.5 text-xs rounded-t border border-b-0 cursor-pointer transition-colors {activeTab ===
			'apps'
				? 'bg-[#F7F6F0] border-[#919B9C] font-semibold text-neutral-900 -mb-px pb-[7px] shadow-[inset_0_2px_0_#E68B2C]'
				: 'bg-[#E1DEC9] border-[#ACA899] text-neutral-700 hover:bg-[#EAE7D6]'}"
		>
			Programs &amp; Games ({launchableApps.length})
		</button>
		<button
			type="button"
			onclick={() => (activeTab = 'specs')}
			class="px-3 py-1.5 text-xs rounded-t border border-b-0 cursor-pointer transition-colors {activeTab ===
			'specs'
				? 'bg-[#F7F6F0] border-[#919B9C] font-semibold text-neutral-900 -mb-px pb-[7px] shadow-[inset_0_2px_0_#E68B2C]'
				: 'bg-[#E1DEC9] border-[#ACA899] text-neutral-700 hover:bg-[#EAE7D6]'}"
		>
			System Info
		</button>
	</div>

	<!-- Tab Content Area -->
	<div class="flex-1 overflow-y-auto p-4 bg-[#F7F6F0]">
		{#if activeTab === 'tour'}
			<div class="flex flex-col gap-3">
				<p class="text-xs text-neutral-700 leading-relaxed">
					Explore a nostalgic Windows XP desktop simulation right in your browser. Launch coding
					puzzles, wire logic circuits, or customize your workspace below.
				</p>

				<div class="flex flex-col gap-2">
					{#each tourTips as tip}
						<div
							class="flex items-start gap-3 p-2.5 rounded bg-white border border-[#D4D0C8] shadow-2xs"
						>
							<div
								class="w-8 h-8 rounded bg-[#EBF3FD] border border-[#B8D4F8] flex items-center justify-center shrink-0 mt-0.5"
							>
								<XpIcon name={tip.icon} class="w-4 h-4 text-[#0053EE]" />
							</div>
							<div class="flex flex-col gap-0.5">
								<span class="text-xs font-semibold text-neutral-900">{tip.title}</span>
								<span class="text-[11px] text-neutral-600 leading-snug">{tip.body}</span>
							</div>
						</div>
					{/each}
				</div>

				<div
					class="mt-1 flex items-center justify-between px-3 py-2 rounded bg-[#EBF3FD] border border-[#B8D4F8]"
				>
					<span class="text-xs text-[#003c74] font-medium">
						Ready to jump straight into a challenge?
					</span>
					<button
						type="button"
						onclick={() => (activeTab = 'apps')}
						class="xp-btn px-2.5 py-1 text-xs font-medium text-neutral-900 cursor-pointer"
					>
						Browse Programs &rarr;
					</button>
				</div>
			</div>
		{:else if activeTab === 'apps'}
			<div class="flex flex-col gap-2">
				{#each launchableApps as app}
					{@const meta = appSummaries[app.appId]}
					<div
						class="flex items-center justify-between gap-3 p-2.5 rounded bg-white border border-[#D4D0C8] hover:border-[#7DA2CE] transition-colors"
					>
						<div class="flex items-center gap-3 min-w-0">
							<div
								class="w-9 h-9 rounded bg-[#F1EFE8] border border-[#D4D0C8] flex items-center justify-center shrink-0"
							>
								<XpIcon name={app.iconName ?? 'app'} class="w-5 h-5 text-[#0053EE]" />
							</div>
							<div class="flex flex-col min-w-0">
								<div class="flex items-center gap-2">
									<span class="text-xs font-bold text-neutral-900 truncate">
										{app.desktopLabel}
									</span>
									{#if meta?.badge}
										<span
											class="text-[10px] font-medium px-1.5 py-0.2 rounded bg-[#EBF3FD] text-[#0053EE] border border-[#B8D4F8] shrink-0"
										>
											{meta.badge}
										</span>
									{/if}
								</div>
								<span class="text-[11px] text-neutral-600 truncate">
									{meta?.tagline ?? 'Desktop application'}
								</span>
							</div>
						</div>

						<button
							type="button"
							onclick={() => launchApp(app.appId)}
							class="xp-btn px-3 py-1 text-xs font-medium text-neutral-900 cursor-pointer shrink-0"
						>
							Launch
						</button>
					</div>
				{/each}
			</div>
		{:else if activeTab === 'specs'}
			<div class="flex flex-col gap-3 text-xs">
				<div class="flex items-center gap-4 p-3 rounded bg-white border border-[#D4D0C8]">
					<div
						class="w-12 h-12 rounded-lg bg-gradient-to-br from-[#226be3] to-[#003ddc] flex items-center justify-center text-white shadow shrink-0"
					>
						<XpIcon name="pc-display" class="w-7 h-7 text-white" />
					</div>
					<div class="flex flex-col gap-0.5">
						<span class="font-bold text-sm text-neutral-900">WiraXP Operating System</span>
						<span class="text-neutral-600">Version 2026 (Build 2600.xpsp_client)</span>
						<span class="text-neutral-500 text-[11px]">Registered to: Wldnz Wira XP</span>
					</div>
				</div>

				<div class="grid grid-cols-2 gap-2 p-3 rounded bg-white border border-[#D4D0C8]">
					<div class="text-neutral-500">Shell Engine:</div>
					<div class="font-medium text-neutral-900">SvelteKit 3 + Svelte 5 Runes</div>

					<div class="text-neutral-500">Display Theme:</div>
					<div class="font-medium text-neutral-900">Windows XP Luna (Blue)</div>

					<div class="text-neutral-500">Storage Backend:</div>
					<div class="font-medium text-neutral-900">LocalStorage (`wira_one_save`)</div>

					<div class="text-neutral-500">Open Windows:</div>
					<div class="font-medium text-neutral-900">{windowManager.windows.length} active</div>
				</div>

				<div class="flex items-center gap-2 pt-1">
					<button
						type="button"
						onclick={() => launchApp('settings')}
						class="xp-btn px-3 py-1 text-xs text-neutral-900 cursor-pointer flex items-center gap-1.5"
					>
						<XpIcon name="gear-fill" class="w-3.5 h-3.5" />
						Open Settings
					</button>
					<button
						type="button"
						onclick={() => launchApp('leaderboard')}
						class="xp-btn px-3 py-1 text-xs text-neutral-900 cursor-pointer flex items-center gap-1.5"
					>
						<XpIcon name="trophy-fill" class="w-3.5 h-3.5" />
						Leaderboard
					</button>
				</div>
			</div>
		{/if}
	</div>

	<!-- Classic XP Wizard Footer -->
	<div
		class="flex items-center justify-between px-4 py-2.5 bg-[#ECE9D8] border-t border-[#ACA899] shrink-0"
	>
		<label class="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
			<input
				type="checkbox"
				checked={showOnStartup}
				onchange={(e) => toggleStartupPreference(e.currentTarget.checked)}
				class="accent-[#0053EE] cursor-pointer"
			/>
			<span>Show this welcome screen at startup</span>
		</label>

		<button
			type="button"
			onclick={dismiss}
			class="xp-btn px-4 py-1 text-xs font-medium text-neutral-900 cursor-pointer"
		>
			Close
		</button>
	</div>
</div>