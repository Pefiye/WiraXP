<script lang="ts">
	import { playLockedClickSound } from './retroSound';
	import XpIcon from "$lib/components/os/XpIcon.svelte";
	import { localeStore } from "$lib/stores/locale.svelte";
	import {
		getStationStatus,
		type CareerTrack,
		type StationCompletion,
		type StationNode
	} from './roadmapEngine';

	interface Props {
		track: CareerTrack;
		selectedStationId: string;
		completedStations: Record<string, StationCompletion>;
		onSelectStation: (stationId: string) => void;
		onBackToArchive: () => void;
	}

	let { track, selectedStationId, completedStations, onSelectStation, onBackToArchive }: Props =
		$props();

	let lockedWarning = $state<string | null>(null);

	let stationsWithStatus = $derived(
		track.stations.map((station) => {
			const status = getStationStatus(station, track.stations, completedStations);
			const completion = completedStations[station.id];
			return {
				...station,
				status,
				stars: completion?.stars ?? 0,
				isSelected: station.id === selectedStationId
			};
		})
	);

	let actOneStations = $derived(stationsWithStatus.filter((s) => s.order <= 5));
	let actTwoStations = $derived(stationsWithStatus.filter((s) => s.order >= 6));

	function handleNodeClick(station: StationNode & { status: 'mastered' | 'active' | 'locked' }) {
		if (station.status === 'locked') {
			playLockedClickSound();
			lockedWarning = localeStore.t.roadmapQuest.lockedStationWarning(
				station.order,
				station.title,
				station.order - 1
			);
			return;
		}
		lockedWarning = null;
		onSelectStation(station.id);
	}
</script>

<section
	class="@container flex flex-col h-full bg-white border-2 border-[#808080] border-b-white border-r-white p-2.5 @sm:p-3 overflow-hidden select-none"
	data-testid="skill-tree-canvas"
>
	<!-- Header Track + Tombol Kembali ke Archive -->
	<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-200 shrink-0">
		<div class="flex items-center gap-2 min-w-0 flex-1">
			<button
				type="button"
				data-testid="back-to-archive-btn"
				onclick={onBackToArchive}
				class="px-2.5 py-1 bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-500 border-r-gray-500 text-[11px] font-bold text-black shrink-0 cursor-pointer"
			>
				{localeStore.t.roadmapQuest.backToArchive}
			</button>
			<div class="min-w-0">
				<h2 class="text-sm font-bold text-[#1E3A8A] truncate">{track.title}</h2>
				<p class="text-[10.5px] text-gray-600 truncate">{track.description}</p>
			</div>
		</div>
		<span
			class="shrink-0 px-2 py-0.5 bg-[#F3F1E6] border border-[#C5C2B8] text-[10px] font-bold text-gray-700"
		>
			{localeStore.t.roadmapQuest.stationsAndBosses(track.stations.length, 2)}
		</span>
	</div>

	<!-- Peringatan jika klik stasiun terkunci -->
	{#if lockedWarning}
		<div
			class="mt-2 px-2.5 py-1.5 bg-amber-50 border border-amber-400 text-[11px] text-amber-950 flex items-center justify-between gap-2 shrink-0"
		>
			<span><XpIcon name="lock-fill" class="w-3 h-3" /> {lockedWarning}</span>
			<button
				type="button"
				onclick={() => (lockedWarning = null)}
				class="font-bold text-amber-800 hover:text-black cursor-pointer"
			>
				×
			</button>
		</div>
	{/if}

	<!-- Kanvas Peta Jalur 10 Stasiun (Scrollable) -->
	<div
		class="flex-1 my-2 overflow-y-auto rounded-xs bg-[#FAF9F5] border border-gray-200 p-2.5 @sm:p-3 space-y-4"
		style="background-image: radial-gradient(#E2E0D8 1px, transparent 1px); background-size: 14px 14px;"
	>
		<!-- ACT I: STATIONS #01 - #05 (MID-BOSS) -->
		<div class="space-y-2">
			<div class="flex flex-wrap items-center justify-between gap-1.5">
				<span
					class="px-2 py-0.5 bg-[#EBF1FC] border border-[#93B4F5] text-[10px] font-extrabold text-[#0F2C6B] uppercase tracking-wider"
				>
					{localeStore.t.roadmapQuest.skillTree.actOneTitle}
				</span>
				<span class="text-[10px] font-bold text-amber-800"><XpIcon name="shield-exclamation" class="w-3 h-3" /> {localeStore.t.roadmapQuest.skillTree.midBossAt}</span>
			</div>

			<div class="grid grid-cols-1 @sm:grid-cols-2 gap-2.5">
				{#each actOneStations as station (station.id)}
					<button
						type="button"
						data-testid={`station-node-${station.order}`}
						onclick={() => handleNodeClick(station)}
						class="relative text-left p-2.5 border-2 transition-all cursor-pointer {station.isBoss
							? '@sm:col-span-2'
							: ''} {station.isSelected ? 'ring-2 ring-[#0055EA]' : ''} {station.status === 'locked'
							? 'bg-gray-100/90 border-gray-300 opacity-75'
							: station.status === 'mastered'
								? 'bg-[#F0F9F4] border-[#2E8B57]'
								: station.isBoss
									? 'bg-amber-100/90 border-amber-600 shadow-sm'
									: 'bg-[#FFF8EB] border-[#E69D35] shadow-sm'}"
					>
						<div class="flex items-center justify-between gap-1">
							<span
								class="text-[9.5px] font-extrabold {station.isBoss
									? 'text-red-700'
									: 'text-gray-500'}"
							>
								{#if station.isBoss}<XpIcon name="shield-exclamation" class="w-2.5 h-2.5" /> {/if}{station.codeLabel}
							</span>

							{#if station.status === 'active'}
								<span
									class="px-1.5 py-0.2 bg-[#F59E0B] text-white text-[9px] font-black uppercase rounded-xs animate-pulse"
								>
									<XpIcon name="bus-front" class="w-2.5 h-2.5" /> {localeStore.t.roadmapQuest.skillTree.youAreHere}
								</span>
							{:else if station.status === 'mastered'}
								<span class="text-[10px] font-bold text-amber-500">
									{#each Array(station.stars) as _}<XpIcon name="star-fill" class="w-2.5 h-2.5" />{/each}{#each Array(3 - station.stars) as _}<XpIcon name="star" class="w-2.5 h-2.5" />{/each}
								</span>
							{/if}
						</div>

						<div class="font-bold text-xs text-slate-900 mt-0.5 leading-snug">
							{station.title}
						</div>
						<div class="text-[10px] text-gray-500 truncate">{station.category}</div>

						<div class="mt-1.5 text-[9.5px] font-bold">
							{#if station.status === 'mastered'}
								<span class="text-[#2E8B57] flex items-center gap-1">
									[<XpIcon name="check-lg" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.masteredBadge}]
								</span>
							{:else if station.status === 'active'}
								<span class="text-[#C2410C] flex items-center gap-1">
									[<XpIcon name="caret-right-fill" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.solveOnRight} <XpIcon name="arrow-right" class="w-2.5 h-2.5 inline" />]
								</span>
							{:else}
								<span class="text-gray-500 flex items-center gap-1">
									[<XpIcon name="lock-fill" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.lockedFinishPrev(station.order - 1)}]
								</span>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		</div>

		<!-- Konektor Penghubung Act I -> Act II -->
		<div class="flex items-center justify-center gap-2 py-0.5">
			<div class="h-0.5 flex-1 bg-dashed border-t-2 border-dashed border-amber-400"></div>
			<span
				class="px-2.5 py-0.5 bg-amber-100 border border-amber-500 text-[9.5px] font-extrabold text-amber-900 uppercase flex items-center gap-1 text-center"
			>
				<XpIcon name="arrow-down" class="w-2.5 h-2.5 inline shrink-0" /> {localeStore.t.roadmapQuest.skillTree.bridgeToAdvanced} <XpIcon name="arrow-down" class="w-2.5 h-2.5 inline shrink-0" />
			</span>
			<div class="h-0.5 flex-1 border-t-2 border-dashed border-amber-400"></div>
		</div>

		<!-- ACT II: STATIONS #06 - #10 (FINAL BOSS) -->
		<div class="space-y-2">
			<div class="flex flex-wrap items-center justify-between gap-1.5">
				<span
					class="px-2 py-0.5 bg-[#EBF1FC] border border-[#93B4F5] text-[10px] font-extrabold text-[#0F2C6B] uppercase tracking-wider"
				>
					{localeStore.t.roadmapQuest.skillTree.actTwoTitle}
				</span>
				<span class="text-[10px] font-bold text-red-700 flex items-center gap-1">
					<XpIcon name="egg-fill" class="w-3 h-3 inline" /> {localeStore.t.roadmapQuest.skillTree.finalBossAt}
				</span>
			</div>

			<div class="grid grid-cols-1 @sm:grid-cols-2 gap-2.5">
				{#each actTwoStations as station (station.id)}
					<button
						type="button"
						data-testid={`station-node-${station.order}`}
						onclick={() => handleNodeClick(station)}
						class="relative text-left p-2.5 border-2 transition-all cursor-pointer {station.isBoss
							? '@sm:col-span-2'
							: ''} {station.isSelected ? 'ring-2 ring-[#0055EA]' : ''} {station.status === 'locked'
							? 'bg-gray-100/90 border-gray-300 opacity-75'
							: station.status === 'mastered'
								? 'bg-[#F0F9F4] border-[#2E8B57]'
								: station.isBoss
									? 'bg-amber-100 border-amber-600 shadow-md'
									: 'bg-[#FFF8EB] border-[#E69D35] shadow-sm'}"
					>
						<div class="flex items-center justify-between gap-1">
							<span
								class="text-[9.5px] font-extrabold flex items-center gap-1 {station.isBoss
									? 'text-red-700'
									: 'text-gray-500'}"
							>
								{#if station.isBoss}<XpIcon name="egg-fill" class="w-2.5 h-2.5 inline" /> {/if}{station.codeLabel}
							</span>

							{#if station.status === 'active'}
								<span
									class="px-1.5 py-0.2 bg-[#F59E0B] text-white text-[9px] font-black uppercase rounded-xs animate-pulse flex items-center gap-1"
								>
									<XpIcon name="bus-front" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.skillTree.youAreHere}
								</span>
							{:else if station.status === 'mastered'}
								<span class="text-[10px] font-bold text-amber-500 flex items-center gap-0.5">
									{#each Array(station.stars) as _}<XpIcon name="star-fill" class="w-2.5 h-2.5 inline" />{/each}{#each Array(3 - station.stars) as _}<XpIcon name="star" class="w-2.5 h-2.5 inline" />{/each}
								</span>
							{/if}
						</div>

						<div class="font-bold text-xs text-slate-900 mt-0.5 leading-snug">
							{station.title}
						</div>
						<div class="text-[10px] text-gray-500 truncate">{station.category}</div>

						<div class="mt-1.5 text-[9.5px] font-bold">
							{#if station.status === 'mastered'}
								<span class="text-[#2E8B57] flex items-center gap-1">
									{#if station.isBoss}
										[<XpIcon name="check-lg" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.masteredBadge}]
									{:else}
										[<XpIcon name="check-lg" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.masteredBadge}]
									{/if}
								</span>
							{:else if station.status === 'active'}
								<span class="text-[#C2410C] flex items-center gap-1">
									{#if station.isBoss}
										[<XpIcon name="fire" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.finalBossReady} <XpIcon name="arrow-right" class="w-2.5 h-2.5 inline" />]
									{:else}
										[<XpIcon name="caret-right-fill" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.solveOnRight} <XpIcon name="arrow-right" class="w-2.5 h-2.5 inline" />]
									{/if}
								</span>
							{:else}
								<span class="text-gray-500 flex items-center gap-1">
									[<XpIcon name="lock-fill" class="w-2.5 h-2.5 inline" /> {localeStore.t.roadmapQuest.lockedFinishPrev(station.order - 1)}]
								</span>
							{/if}
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>

	<!-- Legend Status -->
	<div
		class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-2.5 py-1.5 bg-[#F5F4EE] border border-gray-300 text-[10.5px] text-gray-700 shrink-0"
	>
		<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
			<span class="flex items-center gap-1.5">
				<span class="w-2 h-2 rounded-full bg-[#2E8B57]"></span> {localeStore.t.roadmapQuest.mastered}
			</span>
			<span class="flex items-center gap-1.5">
				<span class="w-2 h-2 rounded-full bg-[#E69D35]"></span> {localeStore.t.roadmapQuest.currentMissionBadge}
			</span>
			<span class="flex items-center gap-1.5">
				<span class="w-2 h-2 rounded-full bg-gray-400"></span> {localeStore.t.roadmapQuest.locked}
			</span>
		</div>
		<span class="font-semibold text-gray-600">{localeStore.t.roadmapQuest.stationsPerTrack}</span>
	</div>
</section>