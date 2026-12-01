<script lang="ts">
  import { windowManager } from "../../stores/windowManager.svelte";
  import { wiraSave } from "../../stores/wiraSave.svelte";
  import { getPlayerName } from "$lib/utils/playerIdentity";
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import DevHandbookModal from "./DevHandbookModal.svelte";
  import MiniPuzzlePanel from "./MiniPuzzlePanel.svelte";
  import { playHintSound, playStationMasteredSound } from "./retroSound";
  import {
    calculateStarsAndXp,
    createInitialRoadmapStats,
    getActiveStationForTrack,
    getCareerTracks,
    getDeveloperRank,
    getMaxPossibleStars,
    getTotalStars,
    getTrackById,
    submitScoreToBackend,
    type RoadmapQuestStats,
    type TrackId,
  } from "./roadmapEngine";
  import { registerRoadmapMenuHandler } from "./RoadmapQuestMenuBar.svelte";
  import SkillTreeCanvas from "./SkillTreeCanvas.svelte";
  import StationSolvedModal from "./StationSolvedModal.svelte";
  import TrackArchiveView from "./TrackArchiveView.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";

  let { windowId, appId }: { windowId: string; appId: string } = $props();

  const fallbackStats = createInitialRoadmapStats();
  const saved = wiraSave.getPreference<RoadmapQuestStats>(
    "roadmapQuestStats",
    fallbackStats,
  );

  let stats = $state<RoadmapQuestStats>({
    callSign: getPlayerName(),
    xp: typeof saved?.xp === "number" ? saved.xp : 0,
    totalArcadeScore:
      typeof saved?.totalArcadeScore === "number" ? saved.totalArcadeScore : 0,
    activeTrackId: saved?.activeTrackId ?? "frontend",
    completedStations: saved?.completedStations
      ? { ...saved.completedStations }
      : {},
    arcadeHistory: Array.isArray(saved?.arcadeHistory)
      ? [...saved.arcadeHistory]
      : [],
  });

  // Nama pemain selalu mengikuti identitas global WiraXP (Lock Screen / Settings)
  $effect(() => {
    const name = getPlayerName();
    if (stats.callSign !== name) stats.callSign = name;
  });

  // Mulai dari Layar 1: Archive (sama seperti RegexDetective & LogicLab)
  let currentView = $state<"archive" | "playground">("archive");
  let mobileTab = $state<"map" | "puzzle" | "profile">("puzzle");

  let careerTracks = $derived(getCareerTracks(localeStore.current));
  let activeTrack = $derived(getTrackById(stats.activeTrackId, localeStore.current));

  let selectedStationId = $state<string>(
    getActiveStationForTrack(
      getTrackById(stats.activeTrackId, localeStore.current),
      stats.completedStations,
    ).id,
  );

  let activeStation = $derived(
    activeTrack.stations.find((s) => s.id === selectedStationId) ??
      activeTrack.stations[0],
  );

  let timeRemaining = $state<number>(activeTrack.stations[0].timeLimit);
  let hintsUsed = $state<number>(0);
  let isHandbookOpen = $state<boolean>(false);
  let showExitConfirm = $state<boolean>(false);

  let solvedModal = $state<{
    isOpen: boolean;
    stars: 1 | 2 | 3;
    xpEarned: number;
    arcadeScore: number;
    rank: "S" | "A" | "B";
  }>({
    isOpen: false,
    stars: 3,
    xpEarned: 0,
    arcadeScore: 0,
    rank: "S",
  });

  let totalStars = $derived(getTotalStars(stats.completedStations));
  let maxStars = $derived(getMaxPossibleStars());
  let rankTitle = $derived(getDeveloperRank(stats.xp, totalStars, localeStore.current));

  let hasNextStation = $derived(
    activeTrack.stations.some((s) => s.order === activeStation.order + 1),
  );

  function persistStats(next: RoadmapQuestStats) {
    stats = next;
    wiraSave.setPreference("roadmapQuestStats", next);
  }

  function selectTrack(trackId: TrackId) {
    const nextTrack = getTrackById(trackId, localeStore.current);
    const nextActiveStation = getActiveStationForTrack(
      nextTrack,
      stats.completedStations,
    );
    persistStats({
      ...stats,
      activeTrackId: trackId,
    });
    selectedStationId = nextActiveStation.id;
    timeRemaining = nextActiveStation.timeLimit;
    hintsUsed = 0;
    solvedModal.isOpen = false;
  }

  function openStationInPlayground(stationId: string) {
    const found = activeTrack.stations.find((s) => s.id === stationId);
    if (!found) return;
    selectedStationId = found.id;
    timeRemaining = found.timeLimit;
    hintsUsed = 0;
    solvedModal.isOpen = false;
    mobileTab = "puzzle";
    currentView = "playground";
  }

  function backToArchive() {
    solvedModal.isOpen = false;
    currentView = "archive";
  }

  function handleUseHint() {
    if (hintsUsed > 0 || stats.xp < 50) return;
    hintsUsed = 1;
    persistStats({
      ...stats,
      xp: Math.max(0, stats.xp - 50),
    });
    playHintSound();
  }

  function handleCompleteStation() {
    const { stars, xpEarned, arcadeScore, rank } = calculateStarsAndXp(
      timeRemaining,
      activeStation.timeLimit,
      hintsUsed,
      activeStation.baseXp,
    );

    const elapsedSeconds = Math.max(1, activeStation.timeLimit - timeRemaining);

    const prev = stats.completedStations[activeStation.id];
    const bestStars = prev ? (Math.max(prev.stars, stars) as 1 | 2 | 3) : stars;
    const xpDelta = prev ? Math.max(0, xpEarned - prev.xpEarned) : xpEarned;

    const newRun = {
      id: `${activeStation.id}-${Date.now()}`,
      stationId: activeStation.id,
      stationTitle: activeStation.title,
      trackId: activeStation.trackId,
      score: arcadeScore,
      xpEarned,
      stars,
      timestamp: Date.now(),
    };

    persistStats({
      ...stats,
      xp: stats.xp + xpDelta,
      totalArcadeScore: stats.totalArcadeScore + arcadeScore,
      completedStations: {
        ...stats.completedStations,
        [activeStation.id]: {
          stars: bestStars,
          bestTimeRemaining: Math.max(
            prev?.bestTimeRemaining ?? 0,
            timeRemaining,
          ),
          bestScore: Math.max(prev?.bestScore ?? 0, arcadeScore),
          xpEarned: Math.max(prev?.xpEarned ?? 0, xpEarned),
        },
      },
      arcadeHistory: [newRun, ...stats.arcadeHistory],
    });

    // Kirim skor ke API backend (/api/scores/submit -> Supabase)
    void submitScoreToBackend({
      playerName: stats.callSign,
      appId: "roadmap-quest",
      stationId: activeStation.id,
      score: arcadeScore,
      xpEarned,
      stars,
      timeSeconds: elapsedSeconds,
    });

    playStationMasteredSound(activeStation.isBoss);
    solvedModal = {
      isOpen: true,
      stars,
      xpEarned,
      arcadeScore,
      rank,
    };
  }

  function handleNextStation() {
    const next = activeTrack.stations.find(
      (s) => s.order === activeStation.order + 1,
    );
    if (next) {
      openStationInPlayground(next.id);
    } else {
      solvedModal.isOpen = false;
    }
  }

  // Timer berjalan hanya saat di Playground & tidak sedang membuka modal
  $effect(() => {
    if (currentView !== "playground" || solvedModal.isOpen || isHandbookOpen)
      return;

    const timer = setInterval(() => {
      if (timeRemaining > 0) {
        timeRemaining -= 1;
      }
    }, 1000);

    return () => clearInterval(timer);
  });

  // Integrasi dengan Menu Bar Windows XP
  $effect(() => {
    return registerRoadmapMenuHandler(windowId, (action) => {
      if (action === "go-archive") {
        backToArchive();
      } else if (action === "reset-puzzle") {
        openStationInPlayground(activeStation.id);
      } else if (action === "reset-all-progress") {
        const fresh = createInitialRoadmapStats();
        persistStats(fresh);
        selectTrack("frontend");
        currentView = "archive";
      } else if (action === "track-frontend") {
        selectTrack("frontend");
      } else if (action === "track-backend") {
        selectTrack("backend");
      } else if (action === "track-devops") {
        selectTrack("devops");
      } else if (action === "use-hint") {
        handleUseHint();
      } else if (action === "open-handbook") {
        isHandbookOpen = true;
      } else if (action === "request-exit") {
        showExitConfirm = true;
      }
    });
  });
</script>

<div
  class="@container relative flex flex-col h-full bg-[#ECE9D8] text-black overflow-hidden"
  data-testid="roadmap-quest-app"
  data-app-id={appId}
>
  {#if currentView === "archive"}
    <div class="flex-1 overflow-hidden">
      <TrackArchiveView
        {stats}
        {activeTrack}
        onSelectTrack={selectTrack}
        onOpenStation={openStationInPlayground}
        onOpenHandbook={() => (isHandbookOpen = true)}
      />
    </div>
  {:else}
    <!-- Compact XP Tab Bar untuk jendela sempit / mobile (< 672px) -->
    <div
      class="flex @2xl:hidden items-center gap-1 px-2 pt-1.5 pb-1 bg-[#DFDCD0] border-b border-[#ACA899] text-[11px] font-bold shrink-0 select-none"
    >
      <button
        type="button"
        onclick={() => (mobileTab = "puzzle")}
        class="flex-1 py-1 px-2 border-2 flex items-center justify-center gap-1 cursor-pointer truncate {mobileTab === 'puzzle'
          ? 'bg-white border-[#0055EA] text-[#0055EA]'
          : 'bg-[#ECE9D8] border-white border-b-gray-500 border-r-gray-500 text-gray-700'}"
      >
        <XpIcon name="rocket-fill" size={10} />
        <span class="truncate">{localeStore.t.roadmapQuest.archive.mobilePuzzleTab}</span>
      </button>
      <button
        type="button"
        onclick={() => (mobileTab = "map")}
        class="flex-1 py-1 px-2 border-2 flex items-center justify-center gap-1 cursor-pointer truncate {mobileTab === 'map'
          ? 'bg-white border-[#0055EA] text-[#0055EA]'
          : 'bg-[#ECE9D8] border-white border-b-gray-500 border-r-gray-500 text-gray-700'}"
      >
        <XpIcon name="map" size={10} />
        <span class="truncate">{localeStore.t.roadmapQuest.archive.mobileMapTab}</span>
      </button>
      <button
        type="button"
        onclick={() => (mobileTab = "profile")}
        class="flex-1 py-1 px-2 border-2 flex items-center justify-center gap-1 cursor-pointer truncate {mobileTab === 'profile'
          ? 'bg-white border-[#0055EA] text-[#0055EA]'
          : 'bg-[#ECE9D8] border-white border-b-gray-500 border-r-gray-500 text-gray-700'}"
      >
        <XpIcon name="person-fill" size={10} />
        <span class="truncate">{localeStore.t.roadmapQuest.archive.mobileProfileTab}</span>
      </button>
    </div>

    <!-- Workspace 3-Kolom Playground -->
    <div
      class="flex-1 flex flex-col @2xl:flex-row gap-2 @4xl:gap-2.5 p-2 @4xl:p-2.5 overflow-hidden"
    >
      <!-- KOLOM KIRI: PLAYER BADGE & CAREER TRACKS -->
      <div
        class="{mobileTab === 'profile' ? 'flex flex-1' : 'hidden'} @2xl:flex @2xl:flex-none w-full @2xl:w-[195px] @4xl:w-[220px] shrink-0 bg-gradient-to-b from-[#98B4E8] to-[#7C9CE0] border border-[#4A6FB5] p-2.5 flex-col gap-2.5 overflow-y-auto select-none"
      >
        <div class="bg-[#EBF1FC] border border-white shadow-2xs">
          <div
            class="px-2.5 py-1 bg-gradient-to-r from-[#5D87D6] to-[#8FB0EC] text-[#0B2358] font-bold text-[11px]"
          >
            {localeStore.t.roadmapQuest.playerBadge}
          </div>
          <div class="p-2.5 text-[11px] space-y-1.5">
            <div class="flex items-center gap-2">
              <div
                class="w-9 h-9 bg-[#2C3E50] border-2 border-gray-500 flex items-center justify-center text-base shrink-0"
              >
                <XpIcon name="person" size={20} />
              </div>
              <div class="min-w-0">
                <div class="font-bold text-[#0F2C6B] font-mono truncate">
                  {stats.callSign}
                </div>
                <div class="text-[10px] text-gray-600 truncate">
                  {rankTitle}
                </div>
              </div>
            </div>

            <div class="pt-1 border-t border-blue-200 space-y-1 text-[11px]">
              <div>
                {localeStore.t.roadmapQuest.score} <strong class="text-emerald-700 font-mono"
                  >{stats.totalArcadeScore.toLocaleString()} pts</strong
                >
              </div>
              <div>
                {localeStore.t.roadmapQuest.totalXp} <strong class="text-[#1E3A8A] font-mono"
                  >{stats.xp.toLocaleString()} XP</strong
                >
              </div>
              <div>
                {localeStore.t.roadmapQuest.stars} <strong class="text-amber-600"
                  ><XpIcon name="star-fill" size={10} /> {totalStars} / {maxStars}</strong
                >
              </div>
            </div>
          </div>
        </div>

        <div class="bg-[#EBF1FC] border border-white shadow-2xs">
          <div
            class="px-2.5 py-1 bg-gradient-to-r from-[#5D87D6] to-[#8FB0EC] text-[#0B2358] font-bold text-[11px]"
          >
            {localeStore.t.roadmapQuest.careerTracks}
          </div>
          <div class="p-2 space-y-1.5">
            {#each careerTracks as track (track.id)}
              {@const isSelected = track.id === stats.activeTrackId}
              <button
                type="button"
                data-testid={`track-select-${track.id}`}
                onclick={() => selectTrack(track.id)}
                class="w-full text-left p-2 border transition-colors cursor-pointer {isSelected
                  ? 'bg-white border-[#0055EA] shadow-2xs'
                  : 'bg-transparent border-transparent hover:bg-white/60'}"
              >
                <div
                  class="flex items-center gap-1.5 text-[11px] font-bold text-slate-900"
                >
                  <span
                    class="w-3 h-3 rounded-full border flex items-center justify-center shrink-0 {isSelected
                      ? 'border-[#0055EA]'
                      : 'border-gray-500'}"
                  >
                    {#if isSelected}
                      <span class="w-1.5 h-1.5 rounded-full bg-[#0055EA]"
                      ></span>
                    {/if}
                  </span>
                  <span class="truncate">{track.title}</span>
                </div>
                <div class="text-[9.5px] text-gray-600 pl-4.5 mt-0.5">
                  {track.subtitle}
                </div>
              </button>
            {/each}
          </div>
        </div>

        <button
          type="button"
          data-testid="open-handbook-btn"
          onclick={() => (isHandbookOpen = true)}
          class="w-full py-2 px-2.5 bg-[#F5F4EE] hover:bg-white border-2 border-white border-b-gray-500 border-r-gray-500 text-[11px] font-bold text-[#0F2C6B] cursor-pointer shadow-2xs"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="book" size={10} /></span> {localeStore.t.roadmapQuest.openHandbook}
        </button>

        <button
          type="button"
          onclick={backToArchive}
          class="mt-auto w-full py-1.5 px-2.5 bg-[#ECE9D8] hover:bg-white border-2 border-white border-b-gray-500 border-r-gray-500 text-[11px] font-bold text-black cursor-pointer"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="folder" size={10} /></span> {localeStore.t.roadmapQuest.backToMissionList}
        </button>
      </div>

      <!-- KOLOM TENGAH: SKILL-TREE MAP -->
      <div
        class="{mobileTab === 'map' ? 'flex-1' : 'hidden'} @2xl:block @2xl:flex-1 min-w-0 min-h-0 overflow-hidden"
      >
        <SkillTreeCanvas
          track={activeTrack}
          selectedStationId={activeStation.id}
          completedStations={stats.completedStations}
          onSelectStation={openStationInPlayground}
          onBackToArchive={backToArchive}
        />
      </div>

      <!-- KOLOM KANAN: ACTIVE MICRO-PUZZLE -->
      <div
        class="{mobileTab === 'puzzle' ? 'flex-1' : 'hidden'} @2xl:block @2xl:flex-none w-full @2xl:w-[255px] @4xl:w-[285px] shrink-0 min-h-0 overflow-hidden"
      >
        <MiniPuzzlePanel
          station={activeStation}
          {timeRemaining}
          {hintsUsed}
          totalXp={stats.xp}
          onUseHint={handleUseHint}
          onCompleteStation={handleCompleteStation}
        />
      </div>
    </div>
  {/if}

  <!-- Status Bar Klasik Windows XP -->
  <div
    class="flex items-center justify-between px-2.5 py-0.5 bg-[#ECE9D8] border-t border-[#ACA899] text-[10.5px] text-gray-700 select-none"
  >
    <span class="truncate">
      {localeStore.t.roadmapQuest.statusBar(stats.callSign, activeTrack.title, stats.totalArcadeScore, stats.xp)}
    </span>
  </div>

  <DevHandbookModal
    isOpen={isHandbookOpen}
    onClose={() => (isHandbookOpen = false)}
  />

  <StationSolvedModal
    isOpen={solvedModal.isOpen}
    station={activeStation}
    stars={solvedModal.stars}
    xpEarned={solvedModal.xpEarned}
    arcadeScore={solvedModal.arcadeScore}
    rank={solvedModal.rank}
    {hasNextStation}
    onNextStation={handleNextStation}
    onBackToArchive={backToArchive}
    onClose={() => (solvedModal.isOpen = false)}
  />

  {#if showExitConfirm}
    <div
      class="absolute inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        class="w-full max-w-[350px] bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
      >
        <div
          class="flex items-center justify-between px-3 py-1 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
        >
          <span>{localeStore.t.roadmapQuest.exitConfirmTitle}</span>
          <button
            type="button"
            onclick={() => (showExitConfirm = false)}
            class="w-4 h-4 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer"
          >
            ×
          </button>
        </div>
        <div class="p-4 flex items-start gap-3 text-xs">
          <XpIcon name="exclamation-triangle" size={24} />
          <p class="leading-relaxed">
            {localeStore.t.roadmapQuest.exitConfirmBody}
          </p>
        </div>
        <div class="flex justify-center gap-2 pb-3">
          <button
            type="button"
            onclick={() => windowManager.closeWindow(windowId)}
            class="px-4 py-1 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-[#0055EA] cursor-pointer"
          >
            {localeStore.t.roadmapQuest.yesExit}
          </button>
          <button
            type="button"
            onclick={() => (showExitConfirm = false)}
            class="px-4 py-1 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer"
          >
            {localeStore.t.roadmapQuest.cancelExit}
          </button>
        </div>
      </div>
    </div>
  {/if}
</div>
