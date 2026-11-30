<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import type { CaseData, RegexDetectiveStats } from "./regexEngine";

  interface Props {
    cases: CaseData[];
    stats: RegexDetectiveStats;
    onOpenCase: (id: number) => void;
    onOpenHandbook: () => void;
  }

  let { cases, stats, onOpenCase, onOpenHandbook }: Props = $props();
  let filterMode = $state<"all" | "solved" | "locked">("all");
  let searchQuery = $state("");

  function getCaseStatus(caseItem: CaseData): "solved" | "ready" | "locked" {
    if (stats.solvedCaseIds.includes(caseItem.id)) return "solved";
    if (caseItem.id === 1 || stats.solvedCaseIds.includes(caseItem.id - 1))
      return "ready";
    return "locked";
  }

  // Derived state untuk melakukan filtering berdasarkan Tab (All/Solved/Locked) DAN Kotak Pencarian
  let filteredCases = $derived(
    cases.filter((c) => {
      const status = getCaseStatus(c);

      // 1. Cek Filter Radio Button
      let matchesTab = true;
      if (filterMode === "solved") matchesTab = status === "solved";
      if (filterMode === "locked") matchesTab = status === "locked";

      // 2. Cek Filter Pencarian (Teks)
      let matchesSearch = true;
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        matchesSearch =
          c.title.toLowerCase().includes(q) ||
          c.codeName.toLowerCase().includes(q) ||
          c.fileName.toLowerCase().includes(q) ||
          c.difficulty.toLowerCase().includes(q);
      }

      return matchesTab && matchesSearch;
    }),
  );
</script>

<div
  class="flex flex-col @2xl:flex-row h-full bg-[#ECE9D8] p-1.5 gap-1.5 overflow-y-auto @2xl:overflow-hidden"
  data-testid="case-archive-view"
>
  <!-- KOLOM KIRI / TOP BAR: Profil Detektif & Filter -->
  <div
    class="w-full @2xl:w-62.5 shrink-0 bg-white border border-gray-400 p-2 @2xl:p-3 flex flex-col gap-2 @2xl:gap-3"
  >
    <!-- Profil Detektif -->
    <div
      class="border-2 border-white border-b-gray-400 border-r-gray-400 bg-[#ECE9D8] px-2.5 py-1.5 @2xl:p-3"
    >
      <div class="flex items-center justify-between gap-2 @2xl:block">
        <div class="flex items-center gap-1.5 min-w-0 @2xl:block">
          <h3
            class="font-bold text-[#0055EA] text-xs uppercase @2xl:mb-2 @2xl:border-b @2xl:border-gray-300 @2xl:pb-1 shrink-0"
          >
            {stats.callSign}
          </h3>
        </div>
        <span class="@2xl:hidden font-bold text-green-700 font-mono text-[11px] shrink-0">
          {stats.totalScore.toLocaleString()} pts • {stats.solvedCaseIds.length}/{cases.length}
        </span>
      </div>

      <div class="hidden @2xl:block text-xs text-gray-800 space-y-1">
        <p class="text-gray-600">Detective on Duty:</p>
        <p class="font-bold text-black text-sm font-mono">{stats.callSign}</p>
        <div class="pt-1"></div>
        <p class="text-gray-600">Total Arcade Score:</p>
        <p class="font-bold text-green-700 font-mono">
          {stats.totalScore.toLocaleString()} pts
        </p>
        <p>
          Cases Cleared:
          <span class="font-bold"
            >{stats.solvedCaseIds.length} / {cases.length}</span
          >
        </p>
      </div>
    </div>

    <!-- Search & Filter Wrapper -->
    <div class="grid grid-cols-1 @md:grid-cols-2 @2xl:grid-cols-1 gap-1.5 @2xl:gap-2">
      <!-- Kotak Pencarian (Search Bar) -->
      <div class="border border-gray-300 bg-[#FAFAFA] p-1.5 @2xl:p-2 text-xs space-y-1">
        <label for="case-search" class="hidden @2xl:block font-bold text-gray-700"
          ><XpIcon name="search" class="inline w-3 h-3" /> Search Evidence:</label
        >
        <input
          id="case-search"
          type="text"
          bind:value={searchQuery}
          placeholder="Cari kasus, file, level..."
          class="w-full border-2 border-gray-400 border-t-gray-600 border-l-gray-600 px-2 py-1 focus:outline-none focus:border-[#0055EA]"
        />
      </div>

      <!-- Filter Status Kasus + Handbook Button on mobile -->
      <div class="border border-gray-300 bg-[#FAFAFA] p-1.5 @2xl:p-2 text-xs flex items-center justify-between gap-2 @2xl:block @2xl:space-y-1">
        <div class="hidden @2xl:block font-bold text-gray-700">Filter Status:</div>
        <div class="flex flex-wrap @2xl:flex-col gap-x-2.5 gap-y-1">
          <label class="flex items-center gap-1 cursor-pointer">
            <input
              type="radio"
              name="case-filter"
              value="all"
              bind:group={filterMode}
            />
            <span>All ({cases.length})</span>
          </label>
          <label class="flex items-center gap-1 cursor-pointer">
            <input
              type="radio"
              name="case-filter"
              value="solved"
              bind:group={filterMode}
            />
            <span>Solved ({stats.solvedCaseIds.length})</span>
          </label>
          <label class="flex items-center gap-1 cursor-pointer">
            <input
              type="radio"
              name="case-filter"
              value="locked"
              bind:group={filterMode}
            />
            <span>Locked</span>
          </label>
        </div>

        <button
          type="button"
          class="@2xl:hidden shrink-0 flex items-center gap-1 px-2 py-1 border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 text-[11px] font-bold cursor-pointer"
          onclick={onOpenHandbook}
        >
          <XpIcon name="book" class="inline w-3 h-3" /> Manual
        </button>
      </div>
    </div>

    <button
      type="button"
      class="hidden @2xl:flex w-full items-center justify-center gap-2 px-3 py-2 border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 active:border-t-gray-500 active:border-l-gray-500 text-xs font-bold mt-auto cursor-pointer"
      onclick={onOpenHandbook}
    >
      <XpIcon name="book" class="inline w-3 h-3" /> Detective Handbook
    </button>
  </div>

  <!-- KOLOM KANAN: Daftar Berkas Kasus -->
  <div
    class="flex-1 bg-white border border-gray-400 p-2.5 @2xl:p-4 @2xl:overflow-y-auto flex flex-col min-w-0"
  >
    <div
      class="flex items-center justify-between gap-2 border-b-2 border-gray-200 pb-1.5 mb-2.5 shrink-0"
    >
      <h2 class="text-xs @md:text-sm @2xl:text-base font-bold text-gray-800 truncate">
        C:\WiraPD\Evidence_Locker\Open_Cases\
      </h2>
      <span
        class="shrink-0 text-[11px] font-bold bg-blue-100 text-blue-800 px-1.5 py-0.5 border border-blue-300"
      >
        {filteredCases.length} Files
      </span>
    </div>

    {#if filteredCases.length === 0}
      <div
        class="flex-1 flex flex-col items-center justify-center text-gray-500 text-sm italic py-6"
      >
        <span class="text-3xl mb-2"><XpIcon name="folder2-open" class="inline w-3 h-3" /></span>
        <p>0 Evidence files matching "{searchQuery}"</p>
      </div>
    {:else}
      <div class="grid grid-cols-1 gap-2">
        {#each filteredCases as caseItem (caseItem.id)}
          {@const status = getCaseStatus(caseItem)}
          {@const bestScore = stats.bestScoresByCase[caseItem.id] ?? 0}

          <div
            class="border border-gray-300 p-2.5 @md:p-3 hover:bg-blue-50/60 transition-colors flex flex-col gap-1.5 min-w-0"
          >
            <div class="flex flex-wrap justify-between items-start gap-1.5">
              <div class="min-w-0 flex-1">
                <p class="text-[11px] font-bold text-gray-500 uppercase">
                  {caseItem.codeName} — {caseItem.difficulty} ({#each Array(caseItem.stars) as _}<XpIcon name="star-fill" class="inline w-2.5 h-2.5" />{/each}{#each Array(5 - caseItem.stars) as _}<XpIcon name="star" class="inline w-2.5 h-2.5" />{/each})
                </p>
                <h4 class="font-bold text-sm text-black">{caseItem.title}</h4>
                <p class="text-[11px] font-mono text-gray-500 truncate">
                  {caseItem.fileName}
                </p>
              </div>

              {#if status === "solved"}
                <span
                  class="bg-green-100 text-green-800 px-1.5 py-0.5 text-[10px] font-bold border border-green-300 shrink-0"
                >
                  <XpIcon name="check" class="inline w-3 h-3" /> SOLVED ({bestScore} pts)
                </span>
              {:else if status === "ready"}
                <span
                  class="bg-blue-100 text-blue-800 px-1.5 py-0.5 text-[10px] font-bold border border-blue-300 shrink-0 animate-pulse"
                >
                  <XpIcon name="play-fill" class="inline w-3 h-3" /> READY TO CRACK
                </span>
              {:else}
                <span
                  class="bg-gray-200 text-gray-600 px-1.5 py-0.5 text-[10px] font-bold border border-gray-300 shrink-0"
                >
                  <XpIcon name="lock-fill" class="inline w-3 h-3" /> LOCKED (#{caseItem.id - 1})
                </span>
              {/if}
            </div>

            <p class="text-xs text-gray-700">{caseItem.briefing}</p>

            <div class="flex justify-end mt-1">
              {#if status !== "locked"}
                <button
                  type="button"
                  class="px-3 py-1 text-xs font-bold border-2 border-white border-b-gray-500 border-r-gray-500 cursor-pointer {status ===
                  'solved'
                    ? 'bg-[#ECE9D8] hover:bg-gray-200 text-black'
                    : 'bg-[#388E3C] hover:bg-[#2E7D32] text-white'}"
                  onclick={() => onOpenCase(caseItem.id)}
                  data-testid={`open-case-${caseItem.id}`}
                >
                  {#if status === "solved"}
                    <XpIcon name="folder2-open" class="inline w-3 h-3" /> Re-Investigate
                  {:else}
                    <XpIcon name="folder2-open" class="inline w-3 h-3" /> Open & Investigate
                  {/if}
                </button>
              {/if}
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>
