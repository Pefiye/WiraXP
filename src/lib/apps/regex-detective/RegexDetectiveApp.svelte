<script lang="ts">
  import { wiraSave } from "../../stores/wiraSave.svelte";
  import { getPlayerName, setPlayerName } from "$lib/utils/playerIdentity";
  import ActiveCaseView from "./ActiveCaseView.svelte";
  import CaseArchiveView from "./CaseArchiveView.svelte";
  import CaseSolvedModal from "./CaseSolvedModal.svelte";
  import DetectiveHandbookModal from "./DetectiveHandbookModal.svelte";
  import {
    createInitialRegexStats,
    DEFAULT_REGEX_STATS,
    REGEX_CASES,
    registerRegexMenuHandler,
    submitScoreToBackend,
    type RegexDetectiveStats,
  } from "./regexEngine";

  let { windowId, appId }: { windowId: string; appId: string } = $props();

  // 1. Ambil data simpanan pemain dari localStorage (wiraSave)
  const initialFallback = createInitialRegexStats();
  const savedStats = wiraSave.getPreference<RegexDetectiveStats>(
    "regexDetectiveStats",
    initialFallback,
  );

  let stats = $state<RegexDetectiveStats>({
    callSign: getPlayerName(),
    totalScore: savedStats?.totalScore ?? 0,
    solvedCaseIds: Array.isArray(savedStats?.solvedCaseIds)
      ? [...savedStats.solvedCaseIds]
      : [],
    bestScoresByCase: savedStats?.bestScoresByCase
      ? { ...savedStats.bestScoresByCase }
      : {},
  });

  // Nama pemain selalu mengikuti identitas global WiraXP (Lock Screen / Settings)
  $effect(() => {
    const name = getPlayerName();
    if (stats.callSign !== name) stats.callSign = name;
  });

  // 2. State navigasi layar & pengaturan aktif
  let currentView = $state<"archive" | "active-case">("archive");
  let activeCaseId = $state<number>(1);
  let inputPattern = $state("");
  let resetCounter = $state(0);
  let streak = $state(0);
  let showCheatsheet = $state(true);
  let showTargetRadar = $state(true);
  let isHandbookOpen = $state(false);

  // 3. State pop-up kemenangan
  let victoryState = $state<{
    isOpen: boolean;
    score: number;
    elapsedSeconds: number;
    hintsUsed: number;
  }>({
    isOpen: false,
    score: 0,
    elapsedSeconds: 0,
    hintsUsed: 0,
  });

  // 4. Data kasus yang sedang dibuka saat ini
  let activeCase = $derived(
    REGEX_CASES.find((c) => c.id === activeCaseId) ?? REGEX_CASES[0],
  );

  let hasNextCase = $derived(
    REGEX_CASES.some((c) => c.id === activeCaseId + 1),
  );

  // Fungsi simpan progres ke WiraXP
  function persistStats(nextStats: RegexDetectiveStats) {
    stats = nextStats;
    wiraSave.setPreference("regexDetectiveStats", nextStats);
  }

  // Pindah ke layar investigasi kasus tertentu
  function openCase(id: number) {
    activeCaseId = id;
    inputPattern = "";
    resetCounter += 1;
    victoryState.isOpen = false;
    currentView = "active-case";
  }

  // Kembali ke layar daftar 5 folder kasus
  function backToArchive() {
    victoryState.isOpen = false;
    currentView = "archive";
  }

  // Dipanggil otomatis saat pemain berhasil memecahkan kasus
  // Dipanggil otomatis saat pemain berhasil memecahkan kasus
  function handleCaseSolved(payload: {
    caseId: number;
    score: number;
    elapsedSeconds: number;
    hintsUsed: number;
  }) {
    streak += 1;

    const prevBest = stats.bestScoresByCase[payload.caseId] ?? 0;
    const updatedBestScores = {
      ...stats.bestScoresByCase,
      [payload.caseId]: Math.max(prevBest, payload.score),
    };

    const updatedSolvedIds = stats.solvedCaseIds.includes(payload.caseId)
      ? stats.solvedCaseIds
      : [...stats.solvedCaseIds, payload.caseId];

    const recalculatedTotal = Object.values(updatedBestScores).reduce(
      (sum, val) => sum + val,
      0,
    );

    persistStats({
      ...stats,
      totalScore: recalculatedTotal,
      solvedCaseIds: updatedSolvedIds,
      bestScoresByCase: updatedBestScores,
    });

    victoryState = {
      isOpen: true,
      score: payload.score,
      elapsedSeconds: payload.elapsedSeconds,
      hintsUsed: payload.hintsUsed,
    };

    // ---------------------------------------------------------
    // [PERSIAPAN BACKEND EXPRESS.JS]
    // Hapus tanda komentar pada blok di bawah ini dan pastikan
    // `submitScoreToBackend` sudah di-import dari `./regexEngine`
    // ketika API Express.js kamu sudah siap menampung data.
    // ---------------------------------------------------------

    submitScoreToBackend({
      playerName: stats.callSign,
      appId: "regex-detective",
      caseId: payload.caseId,
      score: payload.score,
      timeInSeconds: payload.elapsedSeconds,
      hintsUsed: payload.hintsUsed,
    });
  }

  function handleSaveCallSign(newCallSign: string) {
    const finalName = setPlayerName(newCallSign);
    persistStats({
      ...stats,
      callSign: finalName,
    });
  }

  function handleNextCase() {
    const nextId = activeCaseId + 1;
    if (REGEX_CASES.some((c) => c.id === nextId)) {
      openCase(nextId);
    } else {
      backToArchive();
    }
  }

  // Hubungkan tombol di Menu Bar atas (File, Edit, View, Help) ke layar ini
  $effect(() => {
    return registerRegexMenuHandler(windowId, (action) => {
      if (action === "go-archive") {
        backToArchive();
      } else if (action === "clear-input") {
        inputPattern = "";
      } else if (action === "reset-case") {
        inputPattern = "";
        resetCounter += 1;
      } else if (action === "toggle-cheatsheet") {
        showCheatsheet = !showCheatsheet;
      } else if (action === "toggle-target-radar") {
        showTargetRadar = !showTargetRadar;
      } else if (action === "open-handbook") {
        isHandbookOpen = true;
      }
    });
  });
</script>

<div
  class="@container relative flex flex-col h-full bg-[#ECE9D8] text-black overflow-hidden"
  data-testid="regex-detective-app"
  data-app-id={appId}
>
  {#if currentView === "archive"}
    <CaseArchiveView
      cases={REGEX_CASES}
      {stats}
      onOpenCase={openCase}
      onOpenHandbook={() => (isHandbookOpen = true)}
    />
  {:else}
    <ActiveCaseView
      caseData={activeCase}
      {stats}
      {showCheatsheet}
      {showTargetRadar}
      bind:inputPattern
      {resetCounter}
      {streak}
      onBackToArchive={backToArchive}
      onOpenHandbook={() => (isHandbookOpen = true)}
      onToggleTargetRadar={() => (showTargetRadar = !showTargetRadar)}
      onFailAttempt={() => (streak = 0)}
      onCaseSolved={handleCaseSolved}
    />
  {/if}

  <DetectiveHandbookModal
    isOpen={isHandbookOpen}
    onClose={() => (isHandbookOpen = false)}
  />

  <CaseSolvedModal
    isOpen={victoryState.isOpen}
    caseData={activeCase}
    score={victoryState.score}
    elapsedSeconds={victoryState.elapsedSeconds}
    hintsUsed={victoryState.hintsUsed}
    {streak}
    callSign={stats.callSign}
    {hasNextCase}
    onSaveCallSign={handleSaveCallSign}
    onBackToArchive={backToArchive}
    onNextCase={handleNextCase}
  />
</div>
