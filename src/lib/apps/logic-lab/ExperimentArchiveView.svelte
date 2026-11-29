<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import type { ExperimentDefinition, LogicLabStats } from "./logicEngine";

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
  class="flex flex-col h-full bg-[#ECE9D8] overflow-hidden select-none"
  data-testid="experiment-archive-view"
>
  <!-- Address Bar & Search Engine Windows XP Explorer -->
  <div
    class="flex flex-wrap items-center gap-2.5 px-4 py-2 bg-[#ECE9D8] border-b border-gray-400 text-[11px]"
  >
    <div class="flex items-center gap-1.5 flex-1 min-w-[200px]">
      <span class="text-gray-600 font-bold shrink-0">Address</span>
      <div
        class="flex-1 px-2.5 py-0.5 bg-white border border-[#7F9DB9] font-mono text-slate-800 truncate"
      >
        C:\WiraLab\Circuit_Blueprints\Experiments\
      </div>
    </div>

    <!-- Search Engine Kasus -->
    <div
      class="flex items-center gap-1.5 bg-white border border-[#7F9DB9] px-2.5 py-0.5 w-full sm:w-64"
    >
      <span class="text-gray-500 text-xs"><XpIcon name="search" class="inline w-3 h-3" /></span>
      <input
        type="text"
        data-testid="archive-search-input"
        bind:value={searchQuery}
        placeholder="Cari kasus / gate (NAND, MUX, Boss)..."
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

  <!-- Konten 2 Kolom dengan Ruang Napas Lebih Lega -->
  <div
    class="flex-1 flex flex-col md:flex-row gap-4 p-4 overflow-y-auto md:overflow-hidden"
  >
    <!-- Task Pane Kiri -->
    <div
      class="w-full md:w-[240px] shrink-0 bg-gradient-to-b from-[#7BA2E7] to-[#6375D6] p-3 flex flex-col gap-3 md:overflow-y-auto border border-[#003399]"
    >
      <!-- Kartu 1: Lab Technician Profile -->
      <div
        class="bg-[#D6DFF7] border border-white rounded-t-sm overflow-hidden shadow-xs"
      >
        <div
          class="px-2.5 py-1 bg-gradient-to-r from-[#0055EA] to-[#2B72E8] text-white font-bold text-[11px]"
        >
          Lab Technician Profile
        </div>
        <div class="p-2.5 text-[11px] text-slate-900 space-y-1.5">
          <div class="flex items-center gap-2">
            <div
              class="w-8 h-8 shrink-0 bg-[#0F172A] text-[#00FF66] border border-slate-500 flex items-center justify-center font-mono font-bold text-xs"
            >
              IC
            </div>
            <div class="min-w-0">
              <div class="text-[10px] text-slate-600">Technician on Duty:</div>
              <div class="font-bold font-mono text-xs text-[#003399] truncate">
                {stats.callSign}
              </div>
            </div>
          </div>

          <div class="pt-1 border-t border-blue-200 space-y-1">
            <div class="flex justify-between">
              <span>Total Logic Score:</span>
              <strong class="font-mono text-emerald-800"
                >{totalScore.toLocaleString()} pts</strong
              >
            </div>
            <div class="flex justify-between">
              <span>Circuits Solved:</span>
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
            <span>{progressPercent}% complete</span>
            <span>LEVEL {currentLevelBadge}</span>
          </div>
        </div>
      </div>

      <!-- Kartu 2: Quick Links -->
      <div
        class="bg-[#D6DFF7] border border-white rounded-t-sm overflow-hidden shadow-xs"
      >
        <div
          class="px-2.5 py-1 bg-gradient-to-r from-[#0055EA] to-[#2B72E8] text-white font-bold text-[11px]"
        >
          Quick Links & Lab Tools
        </div>
        <div class="p-2.5 space-y-2">
          <button
            type="button"
            onclick={onLaunchSandbox}
            class="w-full py-1.5 px-2.5 text-left text-[11px] font-bold bg-white hover:bg-blue-50 text-[#003399] border border-blue-400 shadow-2xs cursor-pointer flex items-center justify-between"
          >
            <span><XpIcon name="beaker" class="inline w-3 h-3" /> Launch Freeplay Sandbox</span>
            <span>→</span>
          </button>

          <button
            type="button"
            onclick={onOpenHandbook}
            class="w-full py-1.5 px-2.5 text-left text-[11px] font-bold bg-white hover:bg-blue-50 text-[#003399] border border-blue-400 shadow-2xs cursor-pointer flex items-center justify-between"
          >
            <span><XpIcon name="lightbulb" class="inline w-3 h-3" /> Logic Gates 101 Handbook</span>
            <span>?</span>
          </button>
        </div>
      </div>

      <div class="mt-auto text-[10px] text-white/95 leading-relaxed px-1">
        <strong>Info Progres:</strong><br />
        Lv 1–5: Guided Lab • Lv 6–20: Empty Board • Lv 15 &amp; 20: Boss Stages.
      </div>
    </div>

    <!-- Area Kanan: Grid Blueprint Eksperimen Responsif -->
    <div
      class="flex-1 min-w-0 bg-white border-2 border-gray-500 border-b-white border-r-white p-4 md:overflow-y-auto"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-3 mb-3.5"
      >
        <div>
          <h2 class="text-sm font-bold text-[#003399]">
            Circuit Experiment Archive (20 Missions)
          </h2>
          <p class="text-[11px] text-gray-600">
            Menampilkan {filteredExperiments.length} dari {experiments.length} blueprint
            sirkuit.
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
            Semua
          </button>
          <button
            type="button"
            onclick={() => (statusFilter = "unlocked")}
            class="px-2 py-0.5 border cursor-pointer {statusFilter ===
            'unlocked'
              ? 'bg-[#0055EA] text-white border-[#003399] font-bold'
              : 'bg-[#ECE9D8] text-gray-700 border-gray-400'}"
          >
            Terbuka
          </button>
          <button
            type="button"
            onclick={() => (statusFilter = "solved")}
            class="px-2 py-0.5 border cursor-pointer {statusFilter === 'solved'
              ? 'bg-[#0055EA] text-white border-[#003399] font-bold'
              : 'bg-[#ECE9D8] text-gray-700 border-gray-400'}"
          >
            Selesai
          </button>
        </div>
      </div>

      {#if filteredExperiments.length === 0}
        <div class="py-10 text-center text-xs text-gray-500 space-y-2">
          <p>
            Tidak ada eksperimen yang cocok dengan pencarian <strong
              >"{searchQuery}"</strong
            >.
          </p>
          <button
            type="button"
            onclick={() => {
              searchQuery = "";
              statusFilter = "all";
            }}
            class="px-3 py-1 bg-[#ECE9D8] border border-gray-400 text-black font-bold cursor-pointer"
          >
            Reset Filter Pencarian
          </button>
        </div>
      {:else}
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
          {#each filteredExperiments as exp (exp.id)}
            {@const status = getExperimentStatus(exp.id)}
            {@const bestScore = stats.bestScores[exp.id] ?? 0}
            {@const isBoss = exp.difficulty === "BOSS"}
            {@const paddedNum = String(exp.id).padStart(2, "0")}

            <div
              class="min-w-0 border p-3.5 flex flex-col justify-between gap-2.5 transition-colors {isBoss
                ? 'xl:col-span-2 bg-amber-50/40 border-amber-500'
                : 'bg-white border-gray-300 hover:border-[#0055EA] hover:bg-blue-50/30'}"
            >
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="flex items-start gap-2.5 min-w-0 flex-1">
                  <div
                    class="w-10 h-10 shrink-0 rounded-xs flex flex-col items-center justify-center font-mono font-bold text-[10px] border {status ===
                    'locked'
                      ? 'bg-gray-200 border-gray-400 text-gray-500'
                      : isBoss
                        ? 'bg-amber-700 border-amber-950 text-white'
                        : 'bg-[#003399] border-blue-950 text-white'}"
                  >
                    <span>{exp.primaryGate}</span>
                    <span class="text-[8px] text-blue-200">{paddedNum}</span>
                  </div>

                  <div class="min-w-0 flex-1">
                    <div class="text-[9.5px] font-bold text-gray-500 uppercase">
                      {exp.codeName}
                    </div>
                    <h3
                      class="font-bold text-xs text-slate-900 break-words leading-snug"
                    >
                      {exp.fileName}
                    </h3>
                    <div class="text-[9.5px] font-mono text-[#0055EA] truncate">
                      {exp.subtitle}
                    </div>
                  </div>
                </div>

                <span
                  class="text-[9.5px] font-mono px-1.5 py-0.5 bg-[#ECE9D8] border border-gray-400 text-slate-800 shrink-0"
                >
                  {#each Array(exp.stars) as _}<XpIcon name="star-fill" class="inline w-3 h-3" />{/each}{#each Array(5 - exp.stars) as _}<XpIcon name="star" class="inline w-3 h-3" />{/each}
                  {exp.difficulty}
                </span>
              </div>

              <p class="text-[11px] text-slate-700 leading-relaxed break-words">
                {exp.objective}
              </p>

              <div
                class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200 text-[10.5px]"
              >
                {#if status === "solved"}
                  <span class="font-bold text-emerald-700">
                    [ <XpIcon name="check" class="inline w-3 h-3" /> SOLVED - {bestScore.toLocaleString()} pts ]
                  </span>
                {:else if status === "ready"}
                  <span class="font-bold text-[#0055EA]"
                    >[ <XpIcon name="play-fill" class="inline w-3 h-3" /> READY TO BUILD ]</span
                  >
                {:else}
                  <span class="font-bold text-gray-500">
                    [ <XpIcon name="lock-fill" class="inline w-3 h-3" /> LOCKED - Selesaikan Exp {exp.id - 1} ]
                  </span>
                {/if}

                {#if status !== "locked"}
                  <button
                    type="button"
                    data-testid={`open-exp-${exp.id}`}
                    onclick={() => onSelectExperiment(exp.id)}
                    class="px-3 py-1 font-bold border-2 cursor-pointer shrink-0 {status ===
                    'solved'
                      ? 'bg-[#ECE9D8] hover:bg-gray-200 text-black border-white border-b-gray-600 border-r-gray-600'
                      : 'bg-[#388E3C] hover:bg-[#2E7D32] text-white border-green-200 border-b-green-950 border-r-green-950'}"
                  >
                    {#if status === "solved"}
                      <XpIcon name="lightning" class="inline w-3 h-3" /> Replay Lab
                    {:else}
                      <XpIcon name="lightning" class="inline w-3 h-3" /> Open Circuit Lab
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
