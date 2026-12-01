<script lang="ts">
  import {
    getActiveStationForTrack,
    getCareerTracks,
    getDeveloperRank,
    getMaxPossibleStars,
    getStationStatus,
    getTotalStars,
    type CareerTrack,
    type RoadmapQuestStats,
    type TrackId,
  } from "./roadmapEngine";
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    stats: RoadmapQuestStats;
    activeTrack: CareerTrack;
    onSelectTrack: (trackId: TrackId) => void;
    onOpenStation: (stationId: string) => void;
    onOpenHandbook: () => void;
  }

  let {
    stats,
    activeTrack,
    onSelectTrack,
    onOpenStation,
    onOpenHandbook,
  }: Props = $props();

  let searchQuery = $state("");
  let filterStatus = $state<"all" | "mastered" | "locked">("all");

  let careerTracks = $derived(getCareerTracks(localeStore.current));
  let totalStars = $derived(getTotalStars(stats.completedStations));
  let maxStars = $derived(getMaxPossibleStars());
  let rankTitle = $derived(getDeveloperRank(stats.xp, totalStars, localeStore.current));
  let masteredCount = $derived(Object.keys(stats.completedStations).length);
  let totalStationsAllTracks = $derived(
    careerTracks.reduce((sum, t) => sum + t.stations.length, 0),
  );

  let filteredStations = $derived(
    activeTrack.stations.filter((station) => {
      const status = getStationStatus(
        station,
        activeTrack.stations,
        stats.completedStations,
      );
      if (filterStatus === "mastered" && status !== "mastered") return false;
      if (filterStatus === "locked" && status !== "locked") return false;

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        return (
          station.title.toLowerCase().includes(q) ||
          station.category.toLowerCase().includes(q) ||
          station.fileName.toLowerCase().includes(q) ||
          station.codeLabel.toLowerCase().includes(q)
        );
      }
      return true;
    }),
  );

  function openCurrentActiveStation() {
    const target = getActiveStationForTrack(
      activeTrack,
      stats.completedStations,
    );
    onOpenStation(target.id);
  }
  let showMobileProfile = $state(false);
</script>

<div
  class="@container flex flex-col @2xl:flex-row h-full bg-[#ECE9D8] p-2 gap-2 overflow-y-auto @2xl:overflow-hidden select-none"
  data-testid="track-archive-view"
>
  <!-- Mobile Profile Toggle Bar -->
  <button
    type="button"
    onclick={() => (showMobileProfile = !showMobileProfile)}
    class="flex @2xl:hidden items-center justify-between w-full bg-gradient-to-r from-[#5D87D6] to-[#8FB0EC] border border-[#4A6FB5] px-2.5 py-1.5 text-[11px] font-bold text-[#0B2358] shrink-0 cursor-pointer"
  >
    <span class="inline-flex items-center gap-1.5">
      <XpIcon name="person-fill" class="w-3.5 h-3.5" />
      {localeStore.t.roadmapQuest.explorerProfile}
    </span>
    <span>{showMobileProfile ? localeStore.t.roadmapQuest.archive.hideProfile : localeStore.t.roadmapQuest.archive.profileAndFilter}</span>
  </button>

  <!-- KOLOM KIRI: Profil Explorer & Filter (Gaya Windows XP Explorer) -->
  <div
    class="{showMobileProfile ? 'flex' : 'hidden'} @2xl:flex w-full @2xl:w-[235px] @4xl:w-[255px] shrink-0 bg-gradient-to-b from-[#98B4E8] to-[#7C9CE0] border border-[#4A6FB5] p-2.5 flex-col gap-2.5 @2xl:overflow-y-auto"
  >
    <!-- Kartu Profil Adventurer -->
    <div class="bg-[#EBF1FC] border border-white shadow-2xs">
      <div
        class="px-2.5 py-1 bg-gradient-to-r from-[#5D87D6] to-[#8FB0EC] text-[#0B2358] font-bold text-[11px]"
      >
        {localeStore.t.roadmapQuest.explorerProfile}
      </div>
      <div class="p-2.5 text-[11px] space-y-1.5">
        <div class="flex items-center gap-2">
          <div
            class="w-9 h-9 bg-[#1E293B] border-2 border-gray-500 flex items-center justify-center text-base shrink-0"
          >
            <XpIcon name="person-fill" class="w-4 h-4 text-white" />
          </div>
          <div class="min-w-0">
            <div class="font-bold text-[#0F2C6B] font-mono truncate">
              {stats.callSign}
            </div>
            <div class="text-[10px] text-gray-600 truncate">{rankTitle}</div>
          </div>
        </div>

        <div class="pt-1.5 border-t border-blue-200 space-y-1">
          <div class="flex justify-between">
            <span class="text-gray-600">{localeStore.t.roadmapQuest.score}</span>
            <strong class="text-emerald-700 font-mono"
              >{stats.totalArcadeScore.toLocaleString()} pts</strong
            >
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">{localeStore.t.roadmapQuest.totalXp}</span>
            <strong class="text-[#1E3A8A] font-mono"
              >{stats.xp.toLocaleString()} XP</strong
            >
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">{localeStore.t.roadmapQuest.stars}</span>
            <strong class="text-amber-600"><XpIcon name="star-fill" class="w-3 h-3" /> {totalStars} / {maxStars}</strong>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">{localeStore.t.roadmapQuest.nodesCleared}</span>
            <strong>{masteredCount} / {totalStationsAllTracks}</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- Kotak Pencarian Misi -->
    <div class="bg-[#EBF1FC] border border-white p-2.5 text-[11px] space-y-1.5">
      <label for="station-search" class="font-bold text-[#0F2C6B] block"
        ><XpIcon name="search" class="w-3 h-3" /> {localeStore.t.roadmapQuest.searchLabel}</label
      >
      <input
        id="station-search"
        type="text"
        bind:value={searchQuery}
        placeholder={localeStore.t.roadmapQuest.searchPlaceholder}
        class="w-full bg-white border-2 border-gray-400 border-t-gray-600 border-l-gray-600 px-2 py-1 text-xs focus:outline-none focus:border-[#0055EA]"
      />
    </div>

    <!-- Filter Status -->
    <div class="bg-[#EBF1FC] border border-white p-2.5 text-[11px] space-y-1">
      <div class="font-bold text-[#0F2C6B] mb-1">{localeStore.t.roadmapQuest.filterLabel}</div>
      <label class="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name="station-filter"
          value="all"
          bind:group={filterStatus}
        />
        <span>{localeStore.t.roadmapQuest.allStations(activeTrack.stations.length)}</span>
      </label>
      <label class="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name="station-filter"
          value="mastered"
          bind:group={filterStatus}
        />
        <span>{localeStore.t.roadmapQuest.mastered}</span>
      </label>
      <label class="flex items-center gap-2 cursor-pointer">
        <input
          type="radio"
          name="station-filter"
          value="locked"
          bind:group={filterStatus}
        />
        <span>{localeStore.t.roadmapQuest.locked}</span>
      </label>
    </div>

    <button
      type="button"
      onclick={onOpenHandbook}
      class="mt-auto w-full py-2 px-2.5 bg-[#F5F4EE] hover:bg-white border-2 border-white border-b-gray-500 border-r-gray-500 text-[11px] font-bold text-[#0F2C6B] cursor-pointer shadow-2xs"
    >
      <XpIcon name="book-fill" class="w-3 h-3" /> {localeStore.t.roadmapQuest.openHandbook}
    </button>
  </div>

  <!-- KOLOM KANAN: Pemilihan Career Track & Daftar Stasiun -->
  <div
    class="flex-1 min-w-0 bg-white border-2 border-[#808080] border-b-white border-r-white p-2.5 @sm:p-3.5 overflow-y-auto flex flex-col gap-3"
  >
    <!-- Address Bar XP -->
    <div
      class="flex flex-wrap items-center justify-between gap-2 bg-[#F3F1E6] border border-gray-400 px-2.5 py-1.5 text-[11px]"
    >
      <div class="font-mono text-gray-700 truncate min-w-0 flex-1">
        <XpIcon name="folder2-open" class="w-3 h-3" /> C:\WiraQuest\Career_Roadmaps\{activeTrack.id}\
      </div>
      <button
        type="button"
        data-testid="enter-skill-tree-btn"
        onclick={openCurrentActiveStation}
        class="px-3 py-1 bg-[#2E7D32] hover:bg-[#256628] text-white font-bold text-[11px] border-2 border-green-200 border-b-green-950 border-r-green-950 cursor-pointer shrink-0"
      >
        <XpIcon name="map" class="w-3 h-3" /> {localeStore.t.roadmapQuest.openSkillTree} <XpIcon name="arrow-right" class="w-3 h-3" />
      </button>
    </div>

    <!-- Tab Pemilihan 3 Career Tracks -->
    <div class="grid grid-cols-1 @lg:grid-cols-3 gap-2">
      {#each careerTracks as track (track.id)}
        {@const isSelected = track.id === activeTrack.id}
        {@const trackMastered = track.stations.filter(
          (s) => stats.completedStations[s.id],
        ).length}
        <button
          type="button"
          data-testid={`archive-track-${track.id}`}
          onclick={() => onSelectTrack(track.id)}
          class="text-left p-2.5 border-2 transition-all cursor-pointer {isSelected
            ? 'bg-[#EEF4FF] border-[#0055EA] shadow-xs'
            : 'bg-[#F9F9F7] border-gray-300 hover:bg-blue-50/40'}"
        >
          <div class="flex items-center justify-between gap-1">
            <span class="font-bold text-xs text-[#0F2C6B]">{track.title}</span>
            <span
              class="text-[9.5px] font-bold px-1.5 py-0.5 bg-white border border-gray-300 text-gray-700"
            >
              {trackMastered}/{track.stations.length}
            </span>
          </div>
          <p class="text-[10.5px] text-gray-600 mt-0.5">{track.subtitle}</p>
        </button>
      {/each}
    </div>

    <!-- Daftar Kartu Stasiun / Misi -->
    <div class="space-y-2.5 flex-1">
      <div
        class="flex flex-wrap items-center justify-between gap-1 border-b border-gray-200 pb-1"
      >
        <h3 class="text-xs font-bold uppercase tracking-wide text-gray-700">
          {localeStore.t.roadmapQuest.archive.stationsAndChallenges(activeTrack.title)}
        </h3>
        <span class="text-[10.5px] text-gray-500"
          >{localeStore.t.roadmapQuest.archive.selectStationPrompt}</span
        >
      </div>

      {#if filteredStations.length === 0}
        <div class="py-10 text-center text-gray-500 text-xs italic">
          {localeStore.t.roadmapQuest.archive.noMatchFilter(searchQuery)}
        </div>
      {:else}
        <div class="grid grid-cols-1 gap-2.5">
          {#each filteredStations as station (station.id)}
            {@const status = getStationStatus(
              station,
              activeTrack.stations,
              stats.completedStations,
            )}
            {@const completion = stats.completedStations[station.id]}

            <div
              class="border-2 p-3 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 {status ===
              'locked'
                ? 'bg-gray-50 border-gray-300 opacity-80'
                : status === 'mastered'
                  ? 'bg-[#F2FBF5] border-[#2E8B57]'
                  : 'bg-[#FFFDF5] border-[#E69D35] shadow-2xs'}"
            >
              <div class="space-y-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span
                    class="text-[10px] font-extrabold px-1.5 py-0.5 border {station.isBoss
                      ? 'bg-amber-100 border-amber-500 text-amber-900'
                      : 'bg-blue-50 border-blue-300 text-blue-900'}"
                  >
                    {station.codeLabel}
                  </span>
                  <span class="text-[10.5px] font-mono text-gray-500"
                    >{station.fileName}</span
                  >

                  {#if status === "mastered" && completion}
                    <span
                      class="text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-400 px-1.5 py-0.5"
                    >
                      <XpIcon name="check-lg" class="w-3 h-3 inline" /> {localeStore.t.roadmapQuest.masteredBadge} ({#each Array(completion.stars) as _}<XpIcon name="star-fill" class="w-2.5 h-2.5 inline" />{/each} • {completion.bestScore}
                      pts)
                    </span>
                  {:else if status === "active"}
                    <span
                      class="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-400 px-1.5 py-0.5 animate-pulse"
                    >
                      {localeStore.t.roadmapQuest.readyToPlayBadge}
                    </span>
                  {:else}
                    <span
                      class="text-[10px] font-bold bg-gray-200 text-gray-600 border border-gray-300 px-1.5 py-0.5"
                    >
                      <XpIcon name="lock-fill" class="w-3 h-3 inline" /> {localeStore.t.roadmapQuest.lockedBadge(station.order - 1)}
                    </span>
                  {/if}
                </div>

                <h4 class="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  {#if station.isBoss}<XpIcon name="egg-fill" class="w-3.5 h-3.5" />{:else}<XpIcon name="train-front" class="w-3.5 h-3.5" />{/if}
                  <span>{station.title}</span>
                  <span class="text-xs font-normal text-gray-500"
                    >— {station.category}</span
                  >
                </h4>
                <p class="text-xs text-gray-700 leading-relaxed">
                  {station.objective}
                </p>
              </div>

              <div
                class="shrink-0 flex sm:flex-col items-end justify-between gap-2"
              >
                <span class="text-[10.5px] font-mono font-bold text-[#1E3A8A]">
                  {localeStore.t.roadmapQuest.baseXp(station.baseXp)}
                </span>

                {#if status !== "locked"}
                  <button
                    type="button"
                    data-testid={`open-station-${station.id}`}
                    onclick={() => onOpenStation(station.id)}
                    class="px-3.5 py-1.5 text-xs font-bold border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer {status ===
                    'mastered'
                      ? 'bg-[#ECE9D8] hover:bg-gray-200 text-black'
                      : 'bg-[#2E7D32] hover:bg-[#256628] text-white'}"
                  >
                    {status === "mastered"
                      ? localeStore.t.roadmapQuest.replayStation
                      : localeStore.t.roadmapQuest.enterPlayground}
                  </button>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</div>
