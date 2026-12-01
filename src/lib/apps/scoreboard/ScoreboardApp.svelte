<script lang="ts">
  import { getPlayerName, toLeaderboardName } from "$lib/utils/playerIdentity";
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";
  import {
    getLocalArcadeRecords,
    type ScoreboardRecord,
  } from "$lib/utils/scoreApi";
  import {
    formatAppLabel,
    formatCaseLabel,
    formatDynamicMetric,
    SCOREBOARD_APPS,
    type ScoreboardAppFilter,
  } from "./scoreboardData";

  let { windowId, appId }: { windowId: string; appId: string } = $props();

  let selectedApp = $state<ScoreboardAppFilter>("all");
  let selectedCase = $state<string>("all");
  let rankingMode = $state<"arcade" | "aggregate">("aggregate");
  let searchQuery = $state<string>("");
  let isLoading = $state<boolean>(false);
  let isOfflineFallback = $state<boolean>(false);
  let entries = $state<ScoreboardRecord[]>([]);

  // Identitas global pemain (sama dengan Lock Screen / Settings), dalam format leaderboard.
  let activeCallSign = $derived(toLeaderboardName(getPlayerName()));

  let currentAppCatalog = $derived(
    SCOREBOARD_APPS.find((a) => a.id === selectedApp) ?? SCOREBOARD_APPS[0],
  );

  let topThree = $derived(entries.slice(0, 3));

  function filterLocalFallback(): ScoreboardRecord[] {
    const localRows = getLocalArcadeRecords();
    const filtered = localRows.filter((row) => {
      if (selectedApp !== "all" && row.app_id !== selectedApp) return false;
      if (
        rankingMode === "arcade" &&
        selectedCase !== "all" &&
        row.case_id !== selectedCase
      ) {
        return false;
      }
      if (
        searchQuery.trim() &&
        !row.player_name
          .toUpperCase()
          .includes(searchQuery.trim().toUpperCase())
      ) {
        return false;
      }
      return true;
    });

    if (rankingMode === "aggregate") {
      const map = new Map<
        string,
        {
          player_name: string;
          app_id: string;
          best: Map<string, ScoreboardRecord>;
        }
      >();
      for (const r of filtered) {
        const key = `${r.player_name}::${selectedApp === "all" ? "global" : r.app_id}`;
        let group = map.get(key);
        if (!group) {
          group = {
            player_name: r.player_name,
            app_id: selectedApp === "all" ? "global" : r.app_id,
            best: new Map(),
          };
          map.set(key, group);
        }
        const cKey = `${r.app_id}:${r.case_id}`;
        const prev = group.best.get(cKey);
        if (!prev || r.score > prev.score) {
          group.best.set(cKey, r);
        }
      }

      return Array.from(map.values())
        .map((g, idx) => {
          let totalScore = 0;
          let totalTime = 0;
          for (const item of g.best.values()) {
            totalScore += item.score;
            totalTime += item.time_seconds;
          }
          return {
            id: `local-agg-${idx}`,
            player_name: g.player_name,
            app_id: g.app_id,
            case_id: "TOTAL",
            score: totalScore,
            time_seconds: totalTime,
            metrics: { stagesCleared: g.best.size },
            created_at: new Date().toISOString(),
          };
        })
        .sort((a, b) => b.score - a.score || a.time_seconds - b.time_seconds);
    }

    return [...filtered].sort(
      (a, b) => b.score - a.score || a.time_seconds - b.time_seconds,
    );
  }

  async function loadLeaderboard() {
    isLoading = true;
    try {
      const params = new URLSearchParams({
        appId: selectedApp,
        caseId: rankingMode === "aggregate" ? "all" : selectedCase,
        mode: rankingMode,
        search: searchQuery.trim(),
        limit: "50",
      });

      const res = await fetch(`/api/scores?${params.toString()}`);
      const data = await res.json();

      if (data.ok && !data.offline) {
        isOfflineFallback = false;
        entries = data.entries ?? [];
      } else {
        isOfflineFallback = true;
        entries = filterLocalFallback();
      }
    } catch {
      isOfflineFallback = true;
      entries = filterLocalFallback();
    } finally {
      isLoading = false;
    }
  }

  function handleSelectApp(nextApp: ScoreboardAppFilter) {
    selectedApp = nextApp;
    selectedCase = "all";
    if (nextApp === "all") {
      rankingMode = "aggregate";
    }
  }

  $effect(() => {
    void selectedApp;
    void selectedCase;
    void rankingMode;
    void searchQuery;
    void loadLeaderboard();
  });

  function formatDuration(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }
</script>

<div
  class="flex flex-col h-full bg-[#ECE9D8] text-black select-none overflow-hidden"
  data-testid="scoreboard-app"
  data-window-id={windowId}
  data-app-id={appId}
>
  <!-- Banner Header Klasik Windows XP -->
  <div
    class="px-3.5 py-2.5 bg-gradient-to-r from-[#0055EA] via-[#1C6EF2] to-[#3E80ED] text-white border-b-2 border-[#003399] flex flex-wrap items-center justify-between gap-2"
  >
    <div class="flex items-center gap-2.5">
      <div
        class="w-9 h-9 bg-amber-400 text-amber-950 border-2 border-white rounded-xs flex items-center justify-center text-lg font-black shadow-sm"
      >
        <XpIcon name="trophy" size={20} />
      </div>
      <div>
        <h2 class="text-sm font-black tracking-wide leading-tight">
          WiraXP Arcade Hall of Fame
        </h2>
        <p class="text-[11px] text-blue-100">
          Global & Per-Case Leaderboard • Crack The Egg 2026
        </p>
      </div>
    </div>

    <div class="flex items-center gap-2 text-[11px]">
      <span
        class="px-2 py-0.5 font-mono font-bold border {isOfflineFallback
          ? 'bg-amber-100 text-amber-950 border-amber-400'
          : 'bg-emerald-950 text-[#00FF66] border-[#00FF66]'}"
      >
        {isOfflineFallback ? "● LOCAL SAVE MODE" : "● LIVE SUPABASE SYNC"}
      </span>

      <button
        type="button"
        onclick={loadLeaderboard}
        disabled={isLoading}
        class="px-2.5 py-1 font-bold bg-[#ECE9D8] text-black hover:bg-white border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer disabled:opacity-50"
      >
        {#if isLoading}
          <span class="inline-flex items-center gap-1 animate-spin"><XpIcon name="arrow-repeat" size={10} /></span> {localeStore.t.scoreboard.syncing}
        {:else}
          <span class="inline-flex items-center gap-1"><XpIcon name="arrow-repeat" size={10} /></span> {localeStore.t.scoreboard.refresh}
        {/if}
      </button>
    </div>
  </div>

  <!-- Tab Navigasi 5 Aplikasi -->
  <div
    class="flex flex-wrap gap-1 px-2.5 pt-2 bg-[#D4D0C8] border-b border-gray-400 text-xs"
  >
    {#each SCOREBOARD_APPS as appItem (appItem.id)}
      <button
        type="button"
        onclick={() => handleSelectApp(appItem.id)}
        class="px-3 py-1.5 font-bold rounded-t border border-b-0 transition-colors cursor-pointer {selectedApp ===
        appItem.id
          ? 'bg-[#ECE9D8] text-[#0055EA] border-gray-500 -mb-px z-10'
          : 'bg-[#E1DDD2] text-gray-700 border-gray-400 hover:bg-white/70'}"
      >
        {appItem.label}
      </button>
    {/each}
  </div>

  <!-- Filter Bar: Mode Tampilan, Pilihan Case/Level, dan Pencarian Nama -->
  <div
    class="px-3 py-2 bg-[#ECE9D8] border-b border-gray-400 flex flex-wrap items-center justify-between gap-2 text-xs"
  >
    <div class="flex flex-wrap items-center gap-2">
      <!-- Switch Mode: Total Best vs Per-Case Arcade -->
      <div class="flex border border-gray-500 bg-white overflow-hidden">
        <button
          type="button"
          onclick={() => (rankingMode = "aggregate")}
          class="px-2.5 py-1 font-bold cursor-pointer {rankingMode ===
          'aggregate'
            ? 'bg-[#0055EA] text-white'
            : 'bg-white text-gray-700 hover:bg-gray-100'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="trophy" size={10} /></span> {localeStore.t.scoreboard.totalBestScore}
        </button>
        <button
          type="button"
          onclick={() => (rankingMode = "arcade")}
          class="px-2.5 py-1 font-bold border-l border-gray-400 cursor-pointer {rankingMode ===
          'arcade'
            ? 'bg-[#0055EA] text-white'
            : 'bg-white text-gray-700 hover:bg-gray-100'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="controller" size={10} /></span> {localeStore.t.scoreboard.arcadeRun}
        </button>
      </div>

      <!-- Dropdown Case / Stage (Aktif saat mode Arcade Run & spesifik aplikasi) -->
      {#if rankingMode === "arcade" && selectedApp !== "all"}
        <select
          bind:value={selectedCase}
          class="px-2 py-1 bg-white border border-[#7F9DB9] font-semibold text-xs focus:outline-none"
        >
          <option value="all">{localeStore.t.scoreboard.allCases(currentAppCatalog.label)}</option>
          {#each currentAppCatalog.cases as c (c.id)}
            <option value={c.id}>{c.label}</option>
          {/each}
        </select>
      {/if}
    </div>

    <!-- Pencarian Call-Sign -->
    <div class="flex items-center gap-1.5">
      <input
        type="text"
        bind:value={searchQuery}
        placeholder={localeStore.t.scoreboard.searchPlaceholder}
        class="w-44 px-2 py-1 bg-white border border-[#7F9DB9] text-xs font-mono uppercase focus:outline-none"
      />
    </div>
  </div>

  <!-- Konten Utama: Podium Top 3 + Tabel Peringkat -->
  <div class="flex-1 overflow-y-auto p-3 space-y-3">
    {#if topThree.length > 0}
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {#each topThree as player, idx (player.id)}
          {@const medal =
            idx === 0
              ? {
                  icon: "trophy-fill",
                  title: localeStore.t.scoreboard.rankChampion,
                  bg: "bg-amber-50 border-amber-500",
                }
              : idx === 1
                ? {
                    icon: "award-fill",
                    title: localeStore.t.scoreboard.rankRunnerUp,
                    bg: "bg-slate-50 border-slate-400",
                  }
                : {
                    icon: "trophy",
                    title: localeStore.t.scoreboard.rankContender,
                    bg: "bg-orange-50 border-orange-400",
                  }}
          <div
            class="border-2 p-2.5 shadow-xs flex items-center justify-between {medal.bg}"
          >
            <div class="min-w-0">
              <div class="text-[10px] font-black tracking-wider text-gray-600">
                {medal.title}
              </div>
              <div class="font-mono font-black text-sm text-black truncate">
                {player.player_name}
              </div>
              <div class="text-[11px] text-gray-700 truncate">
                {formatCaseLabel(player.app_id, player.case_id)}
              </div>
            </div>
            <div class="text-right shrink-0 pl-2">
              <XpIcon name={medal.icon} size={20} />
              <div class="font-mono font-black text-sm text-[#0055EA] mt-1">
                {player.score.toLocaleString()} pts
              </div>
            </div>
          </div>
        {/each}
      </div>
    {/if}

    <!-- Tabel Peringkat Windows XP Explorer -->
    <div
      class="bg-white border-2 border-gray-500 border-b-white border-r-white overflow-x-auto"
    >
      <table class="w-full border-collapse text-left text-xs">
        <thead>
          <tr
            class="bg-[#D4D0C8] border-b border-gray-400 text-gray-800 font-bold"
          >
            <th class="py-1.5 px-2.5 w-14 text-center">{localeStore.t.scoreboard.rank}</th>
            <th class="py-1.5 px-2.5">{localeStore.t.scoreboard.callSign}</th>
            <th class="py-1.5 px-2.5">{localeStore.t.scoreboard.application}</th>
            <th class="py-1.5 px-2.5">{localeStore.t.scoreboard.stageCase}</th>
            <th class="py-1.5 px-2.5">{localeStore.t.scoreboard.metrics}</th>
            <th class="py-1.5 px-2.5 text-right">{localeStore.t.scoreboard.time}</th>
            <th class="py-1.5 px-2.5 text-right">{localeStore.t.scoreboard.score}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 font-mono">
          {#if entries.length === 0}
            <tr>
              <td colspan="7" class="py-8 text-center font-sans text-gray-600">
                {isLoading
                  ? localeStore.t.scoreboard.loadingRecords
                  : localeStore.t.scoreboard.emptyFilterMessage}
              </td>
            </tr>
          {:else}
            {#each entries as row, idx (row.id)}
              {@const isCurrentUser =
                activeCallSign &&
                row.player_name.toUpperCase() === activeCallSign}
              <tr
                class="transition-colors {isCurrentUser
                  ? 'bg-blue-50/90 font-bold'
                  : 'hover:bg-amber-50/60'}"
              >
                <td class="py-1.5 px-2.5 text-center font-black">
                  {#if idx === 0}
                    <span class="inline-flex items-center gap-1"><XpIcon name="trophy-fill" size={10} /></span> #1
                  {:else if idx === 1}
                    <span class="inline-flex items-center gap-1"><XpIcon name="award-fill" size={10} /></span> #2
                  {:else if idx === 2}
                    <span class="inline-flex items-center gap-1"><XpIcon name="trophy" size={10} /></span> #3
                  {:else}
                    #{idx + 1}
                  {/if}
                </td>
                <td class="py-1.5 px-2.5">
                  <span>{row.player_name}</span>
                  {#if isCurrentUser}
                    <span
                      class="ml-1.5 px-1 py-0.2 text-[9px] font-sans bg-[#0055EA] text-white rounded-xs"
                    >
                      YOU
                    </span>
                  {/if}
                </td>
                <td class="py-1.5 px-2.5 font-sans text-[11px]">
                  {formatAppLabel(row.app_id)}
                </td>
                <td class="py-1.5 px-2.5 font-sans text-[11px] text-gray-700">
                  {formatCaseLabel(row.app_id, row.case_id)}
                </td>
                <td class="py-1.5 px-2.5 font-sans text-[11px] text-gray-600">
                  {formatDynamicMetric(row)}
                </td>
                <td class="py-1.5 px-2.5 text-right text-gray-700">
                  {formatDuration(row.time_seconds)}
                </td>
                <td
                  class="py-1.5 px-2.5 text-right font-black text-emerald-700"
                >
                  {row.score.toLocaleString()}
                </td>
              </tr>
            {/each}
          {/if}
        </tbody>
      </table>
    </div>
  </div>

  <!-- Status Bar Bawah -->
  <div
    class="px-3 py-1 bg-[#D4D0C8] border-t border-gray-400 text-[11px] text-gray-700 flex items-center justify-between"
  >
    <span>
      {localeStore.t.scoreboard.modeLabel} <strong
        >{rankingMode === "aggregate"
          ? localeStore.t.scoreboard.modeTotalBest
          : localeStore.t.scoreboard.modeArcadeRun}</strong
      >
    </span>
    <span>{localeStore.t.scoreboard.showingTopRecords(entries.length)}</span>
  </div>
</div>
