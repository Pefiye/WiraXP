<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import type { ExperimentDefinition, LogicLabStats } from "./logicEngine";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    experiments: ExperimentDefinition[];
    stats: LogicLabStats;
    onSelectExperiment: (experimentId: number) => void;
    onLaunchSandbox: () => void;
    onOpenHandbook: () => void;
  }

  let {
    experiments,
    stats,
    onSelectExperiment,
    onLaunchSandbox,
    onOpenHandbook,
  }: Props = $props();

  let searchQuery = $state("");
  let statusFilter = $state<"all" | "solved" | "unlocked">("all");

  let isSidebarCollapsed = $state(
    typeof window !== "undefined" && window.innerWidth < 768,
  );
  let isProfileOpen = $state(true);
  let isQuickLinksOpen = $state(true);

  let totalScore = $derived(
    Object.values(stats.bestScores).reduce((acc, val) => acc + val, 0),
  );

  let progressPercent = $derived(
    Math.round(
      (stats.solvedExperiments.length / Math.max(1, experiments.length)) * 100,
    ),
  );

  let currentLevelBadge = $derived(
    String(
      Math.min(experiments.length, stats.solvedExperiments.length + 1),
    ).padStart(2, "0"),
  );

  function getExperimentStatus(expId: number): "solved" | "ready" | "locked" {
    if (stats.solvedExperiments.includes(expId)) return "solved";
    if (expId === 1 || stats.solvedExperiments.includes(expId - 1))
      return "ready";
    return "locked";
  }

  let filteredExperiments = $derived.by(() => {
    const q = searchQuery.trim().toLowerCase();
    return experiments.filter((exp) => {
      const status = getExperimentStatus(exp.id);
      if (statusFilter === "solved" && status !== "solved") return false;
      if (statusFilter === "unlocked" && status === "locked") return false;

      if (!q) return true;
      const paddedId = String(exp.id).padStart(2, "0");
      return (
        exp.title.toLowerCase().includes(q) ||
        exp.fileName.toLowerCase().includes(q) ||
        exp.primaryGate.toLowerCase().includes(q) ||
        exp.difficulty.toLowerCase().includes(q) ||
        exp.objective.toLowerCase().includes(q) ||
        `exp ${exp.id}`.includes(q) ||
        paddedId.includes(q)
      );
    });
  });
</script>

<div
  class="@container flex flex-col h-full bg-[#ECE9D8] overflow-hidden select-none"
  data-testid="experiment-archive-view"
>
  <!-- Address Bar & Explorer Toolbar Windows XP -->
  <div
    class="flex flex-wrap items-center gap-1.5 @sm:gap-2 px-2 @sm:px-3 py-1.5 bg-[#ECE9D8] border-b border-gray-400 text-[11px]"
  >
    <!-- Toggle Task Pane (Windows XP Explorer Folders/Tasks button) -->
    <button
      type="button"
      onclick={() => (isSidebarCollapsed = !isSidebarCollapsed)}
      class="px-2 py-0.5 bg-[#ECE9D8] hover:bg-white/80 active:bg-[#D4D0C8] border-2 border-white border-b-gray-600 border-r-gray-600 active:border-t-gray-600 active:border-l-gray-600 text-[#003399] font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
      title={isSidebarCollapsed ? localeStore.t.logicLab.showTaskPane : localeStore.t.logicLab.hideTaskPane}
    >
      <XpIcon name="layout-sidebar" class="inline w-3.5 h-3.5" />
      <span class="hidden @sm:inline">{isSidebarCollapsed ? localeStore.t.logicLab.showTasks : localeStore.t.logicLab.hideTasks}</span>
    </button>

    <div class="flex items-center gap-1.5 flex-1 min-w-[140px]">
      <span class="text-gray-600 font-bold shrink-0 hidden @sm:inline">{localeStore.t.logicLab.addressLabel}</span>
      <div
        class="flex-1 px-2 py-0.5 bg-white border border-[#7F9DB9] font-mono text-slate-800 truncate"
      >
        C:\WiraLab\Circuit_Blueprints\Experiments\
      </div>
    </div>

    <!-- Search Engine Kasus -->
    <div
      class="flex items-center gap-1.5 bg-white border border-[#7F9DB9] px-2.5 py-0.5 w-full @sm:w-56 @md:w-64"
    >
      <span class="text-gray-500 text-xs"><XpIcon name="search" class="inline w-3 h-3" /></span>
      <input
        type="text"
        data-testid="archive-search-input"
        bind:value={searchQuery}
        placeholder={localeStore.t.logicLab.searchEnginePlaceholder}
        class="w-full text-[11px] bg-transparent text-slate-900 focus:outline-none"
      />
      {#if searchQuery}
        <button
          type="button"
          onclick={() => (searchQuery = "")}
          class="text-gray-500 hover:text-black font-bold px-1 cursor-pointer"
          title="Hapus pencarian"
        >
          ×
        </button>
      {/if}
    </div>
  </div>

  <!-- Konten Utama 2 Kolom Responsif -->
  <div
    class="flex-1 flex flex-col @md:flex-row gap-2.5 @md:gap-3 p-2 @md:p-3 overflow-y-auto @md:overflow-hidden min-h-0"
  >
    <!-- Task Pane Kiri (Windows XP Luna Blue Common Tasks) -->
    {#if !isSidebarCollapsed}
      <div
        class="w-full @md:w-[220px] @lg:w-[240px] shrink-0 bg-gradient-to-b from-[#7BA2E7] to-[#6375D6] p-2.5 flex flex-col gap-2.5 @md:overflow-y-auto border border-[#003399]"
      >
        <!-- Kartu 1: Lab Technician Profile -->
        <div
          class="bg-[#D6DFF7] border border-white rounded-t-sm overflow-hidden shadow-xs"
        >
          <div
            class="px-2.5 py-1 bg-gradient-to-r from-[#0055EA] to-[#2B72E8] text-white font-bold text-[11px] flex items-center justify-between"
          >
            <span>{localeStore.t.logicLab.labTechnicianProfile}</span>
            <button
              type="button"
              onclick={() => (isProfileOpen = !isProfileOpen)}
              class="w-4 h-4 text-white hover:text-amber-200 text-[10px] font-bold flex items-center justify-center cursor-pointer"
              title={isProfileOpen ? localeStore.t.logicLab.minimizeSection : localeStore.t.logicLab.expandSection}
            >
              {isProfileOpen ? "▲" : "▼"}
            </button>
          </div>
          {#if isProfileOpen}
            <div class="p-2.5 text-[11px] text-slate-900 space-y-1.5">
              <div class="flex items-center gap-2">
                <div
                  class="w-8 h-8 shrink-0 bg-[#0F172A] text-[#00FF66] border border-slate-500 flex items-center justify-center font-mono font-bold text-xs"
                >
                  IC
                </div>
                <div class="min-w-0">
                  <div class="text-[10px] text-slate-600">{localeStore.t.logicLab.technicianOnDuty}</div>
                  <div class="font-bold font-mono text-xs text-[#003399] truncate">
                    {stats.callSign}
                  </div>
                </div>
              </div>

              <div class="pt-1 border-t border-blue-200 space-y-1">
                <div class="flex justify-between">
                  <span>{localeStore.t.logicLab.totalLogicScore}</span>
                  <strong class="font-mono text-emerald-800"
                    >{totalScore.toLocaleString()} pts</strong
                  >
                </div>
                <div class="flex justify-between">
                  <span>{localeStore.t.logicLab.circuitsSolved}</span>
                  <strong
                    >{stats.solvedExperiments.length} / {experiments.length}</strong
                  >
                </div>
              </div>

              <div class="w-full h-2.5 bg-white border border-blue-400 p-0.5">
                <div
                  class="h-full bg-[#388E3C] transition-all duration-300"
                  style="width: {progressPercent}%;"
                ></div>
              </div>
              <div
                class="flex justify-between text-[9.5px] font-mono text-slate-700"
              >
                <span>{localeStore.t.logicLab.percentComplete(progressPercent)}</span>
                <span>{localeStore.t.logicLab.levelBadge(currentLevelBadge)}</span>
              </div>
            </div>
          {/if}
        </div>

        <!-- Kartu 2: Quick Links -->
        <div
          class="bg-[#D6DFF7] border border-white rounded-t-sm overflow-hidden shadow-xs"
        >
          <div
            class="px-2.5 py-1 bg-gradient-to-r from-[#0055EA] to-[#2B72E8] text-white font-bold text-[11px] flex items-center justify-between"
          >
            <span>{localeStore.t.logicLab.quickLinksTitle}</span>
            <button
              type="button"
              onclick={() => (isQuickLinksOpen = !isQuickLinksOpen)}
              class="w-4 h-4 text-white hover:text-amber-200 text-[10px] font-bold flex items-center justify-center cursor-pointer"
              title={isQuickLinksOpen ? localeStore.t.logicLab.minimizeSection : localeStore.t.logicLab.expandSection}
            >
              {isQuickLinksOpen ? "▲" : "▼"}
            </button>
          </div>
          {#if isQuickLinksOpen}
            <div class="p-2.5 space-y-2">
              <button
                type="button"
                onclick={onLaunchSandbox}
                class="w-full py-1.5 px-2.5 text-left text-[11px] font-bold bg-white hover:bg-blue-50 text-[#003399] border border-blue-400 shadow-2xs cursor-pointer flex items-center justify-between"
              >
                <span><XpIcon name="beaker" class="inline w-3 h-3" /> {localeStore.t.logicLab.launchSandbox}</span>
                <span>→</span>
              </button>

              <button
                type="button"
                onclick={onOpenHandbook}
                class="w-full py-1.5 px-2.5 text-left text-[11px] font-bold bg-white hover:bg-blue-50 text-[#003399] border border-blue-400 shadow-2xs cursor-pointer flex items-center justify-between"
              >
                <span><XpIcon name="lightbulb" class="inline w-3 h-3" /> {localeStore.t.logicLab.gatesHandbook}</span>
                <span>?</span>
              </button>
            </div>
          {/if}
        </div>

        <div class="mt-auto text-[10px] text-white/95 leading-relaxed px-1 hidden @md:block">
          <strong>{localeStore.t.logicLab.progressInfoTitle}</strong><br />
          {localeStore.t.logicLab.progressInfoBody}
        </div>
      </div>
    {:else}
      <!-- Collapsed Task Pane Bar (Slim XP Bar) -->
      <button
        type="button"
        class="hidden @md:flex flex-col items-center py-2 px-1 bg-gradient-to-b from-[#7BA2E7] to-[#6375D6] border border-[#003399] w-7 shrink-0 cursor-pointer text-left"
        onclick={() => (isSidebarCollapsed = false)}
        title={localeStore.t.logicLab.openTaskPaneTitle}
      >
        <span class="text-white hover:text-amber-200 font-bold text-xs" aria-hidden="true">
          »
        </span>
        <span class="writing-vertical-lr text-white font-bold text-[10px] tracking-wider mt-4 opacity-90">
          {localeStore.t.logicLab.taskPaneTitle}
        </span>
      </button>
    {/if}

    <!-- Area Kanan: Grid Blueprint Eksperimen Responsif -->
    <div
      class="@container @md:flex-1 min-w-0 bg-white border-2 border-gray-500 border-b-white border-r-white p-2.5 @sm:p-4 @md:overflow-y-auto"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-2.5 mb-3"
      >
        <div>
          <h2 class="text-sm font-bold text-[#003399]">
            {localeStore.t.logicLab.circuitArchiveHeader}
          </h2>
          <p class="text-[11px] text-gray-600">
            {localeStore.t.logicLab.showingBlueprints(filteredExperiments.length, experiments.length)}
          </p>
        </div>

        <!-- Filter Cepat Status -->
        <div class="flex items-center gap-1 text-[10.5px]">
          <button
            type="button"
            onclick={() => (statusFilter = "all")}
            class="px-2 py-0.5 border cursor-pointer {statusFilter === 'all'
              ? 'bg-[#0055EA] text-white border-[#003399] font-bold'
              : 'bg-[#ECE9D8] text-gray-700 border-gray-400'}"
          >
            {localeStore.t.logicLab.filterSemua}
          </button>
          <button
            type="button"
            onclick={() => (statusFilter = "unlocked")}
            class="px-2 py-0.5 border cursor-pointer {statusFilter ===
            'unlocked'
              ? 'bg-[#0055EA] text-white border-[#003399] font-bold'
              : 'bg-[#ECE9D8] text-gray-700 border-gray-400'}"
          >
            {localeStore.t.logicLab.filterTerbuka}
          </button>
          <button
            type="button"
            onclick={() => (statusFilter = "solved")}
            class="px-2 py-0.5 border cursor-pointer {statusFilter === 'solved'
              ? 'bg-[#0055EA] text-white border-[#003399] font-bold'
              : 'bg-[#ECE9D8] text-gray-700 border-gray-400'}"
          >
            {localeStore.t.logicLab.filterSelesai}
          </button>
        </div>
      </div>

      {#if filteredExperiments.length === 0}
        <div class="py-10 text-center text-xs text-gray-500 space-y-2">
          <p>
            {localeStore.t.logicLab.noExperimentsFound(searchQuery)}
          </p>
          <button
            type="button"
            onclick={() => {
              searchQuery = "";
              statusFilter = "all";
            }}
            class="px-3 py-1 bg-[#ECE9D8] border border-gray-400 text-black font-bold cursor-pointer"
          >
            {localeStore.t.logicLab.resetSearchFilter}
          </button>
        </div>
      {:else}
        <div class="archive-cards-grid">
          {#each filteredExperiments as exp (exp.id)}
            {@const status = getExperimentStatus(exp.id)}
            {@const bestScore = stats.bestScores[exp.id] ?? 0}
            {@const isBoss = exp.difficulty === "BOSS"}
            {@const paddedNum = String(exp.id).padStart(2, "0")}
            {@const localizedExp = localeStore.t.logicLab.experiments[exp.id]}

            <div
              class="min-w-0 border p-3 flex flex-col justify-between gap-2.5 transition-colors {isBoss
                ? 'boss-card-span bg-amber-50/40 border-amber-500'
                : 'bg-white border-gray-300 hover:border-[#0055EA] hover:bg-blue-50/30'}"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-start gap-2.5 min-w-0 flex-1">
                  <!-- Gate Icon Box -->
                  <div
                    class="w-10 h-10 shrink-0 rounded-xs flex flex-col items-center justify-center font-mono font-bold text-[10px] border shadow-2xs {status ===
                    'locked'
                      ? 'bg-gray-200 border-gray-400 text-gray-500'
                      : isBoss
                        ? 'bg-amber-700 border-amber-950 text-white'
                        : 'bg-[#003399] border-blue-950 text-white'}"
                  >
                    <span>{exp.primaryGate}</span>
                    <span class="text-[8px] {isBoss ? 'text-amber-200' : 'text-blue-200'}">{paddedNum}</span>
                  </div>

                  <!-- CodeName & File Title -->
                  <div class="min-w-0 flex-1">
                    <div class="text-[9.5px] font-bold text-gray-500 uppercase truncate">
                      {exp.codeName}
                    </div>
                    <h3
                      class="font-bold text-xs text-slate-900 leading-snug break-all line-clamp-2"
                      title={exp.fileName}
                    >
                      {exp.fileName}
                    </h3>
                    <div class="text-[9.5px] font-mono text-[#0055EA] truncate">
                      {exp.subtitle}
                    </div>
                  </div>
                </div>

                <!-- Star / Difficulty Badge -->
                <span
                  class="text-[9.5px] font-mono px-1.5 py-0.5 bg-[#ECE9D8] border border-gray-400 text-slate-800 shrink-0 whitespace-nowrap shadow-2xs"
                >
                  {#each Array(exp.stars) as _}<XpIcon name="star-fill" class="inline w-3 h-3 text-amber-600" />{/each}{#each Array(5 - exp.stars) as _}<XpIcon name="star" class="inline w-3 h-3 text-gray-400" />{/each}
                  <span class="ml-0.5 font-sans font-bold">{exp.difficulty}</span>
                </span>
              </div>

              <p class="text-[11px] text-slate-700 leading-relaxed line-clamp-3">
                {localizedExp ? localizedExp.objective : exp.objective}
              </p>

              <div
                class="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-gray-200 text-[10.5px]"
              >
                {#if status === "solved"}
                  <span class="font-bold text-emerald-700 truncate">
                    {localeStore.t.logicLab.badgeSolved(bestScore)}
                  </span>
                {:else if status === "ready"}
                  <span class="font-bold text-[#0055EA] truncate">
                    {localeStore.t.logicLab.badgeReady}
                  </span>
                {:else}
                  <span class="font-bold text-gray-500 truncate">
                    {localeStore.t.logicLab.badgeLocked(exp.id - 1)}
                  </span>
                {/if}

                {#if status !== "locked"}
                  <button
                    type="button"
                    data-testid={`open-exp-${exp.id}`}
                    onclick={() => onSelectExperiment(exp.id)}
                    class="px-2.5 py-1 text-[11px] font-bold border-2 cursor-pointer shrink-0 ml-auto whitespace-nowrap {status ===
                    'solved'
                      ? 'bg-[#ECE9D8] hover:bg-gray-200 text-black border-white border-b-gray-600 border-r-gray-600'
                      : 'bg-[#388E3C] hover:bg-[#2E7D32] text-white border-green-200 border-b-green-950 border-r-green-950'}"
                  >
                    {#if status === "solved"}
                      <XpIcon name="lightning" class="inline w-3 h-3" /> {localeStore.t.logicLab.replayLab}
                    {:else}
                      <XpIcon name="lightning" class="inline w-3 h-3" /> {localeStore.t.logicLab.openCircuitLab}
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
</div>

<style>
  .writing-vertical-lr {
    writing-mode: vertical-lr;
  }

  .archive-cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr));
    gap: 0.875rem;
  }

  @container (min-width: 600px) {
    .boss-card-span {
      grid-column: span 2;
    }
  }
</style>
