<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    viewMode: "archive" | "puzzle" | "sandbox";
    isRunning: boolean;
    totalScore: number;
    elapsedSeconds: number;
    onStartSimulation: () => void;
    onPauseSimulation: () => void;
    onResetWires: () => void;
    onClearCanvas?: () => void;
    onSwitchViewMode: (nextMode: "archive" | "puzzle" | "sandbox") => void;
    onOpenHandbook: () => void;
  }

  let {
    viewMode,
    isRunning,
    totalScore,
    elapsedSeconds,
    onStartSimulation,
    onPauseSimulation,
    onResetWires,
    onClearCanvas,
    onSwitchViewMode,
    onOpenHandbook,
  }: Props = $props();

  let formattedClock = $derived.by(() => {
    const mins = Math.floor(elapsedSeconds / 60);
    const secs = elapsedSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  });
</script>

<div
  class="@container flex flex-wrap items-center justify-between gap-1.5 @sm:gap-2 px-2 @sm:px-2.5 py-1 @sm:py-1.5 bg-[#ECE9D8] border-b-2 border-[#808080] select-none"
>
  <!-- Kiri: Navigasi Ruangan & Kontrol Simulasi -->
  <div class="flex flex-wrap items-center gap-1 @sm:gap-1.5 min-w-0">
    <div
      class="flex items-center bg-[#D4D0C8] p-0.5 border border-gray-500 text-[10.5px] @sm:text-[11px]"
    >
      <button
        type="button"
        onclick={() => onSwitchViewMode("archive")}
        class="px-1.5 @sm:px-2.5 py-0.5 font-bold cursor-pointer whitespace-nowrap {viewMode === 'archive'
          ? 'bg-[#0055EA] text-white'
          : 'text-gray-800 hover:bg-white/60'}"
      >
        <XpIcon name="folder" class="inline w-3 h-3" /> {localeStore.t.logicLab.toolbar.archive}
      </button>
      <button
        type="button"
        onclick={() => onSwitchViewMode("puzzle")}
        class="px-1.5 @sm:px-2.5 py-0.5 font-bold cursor-pointer whitespace-nowrap {viewMode === 'puzzle'
          ? 'bg-[#0055EA] text-white'
          : 'text-gray-800 hover:bg-white/60'}"
      >
        <XpIcon name="puzzle" class="inline w-3 h-3" /> {localeStore.t.logicLab.toolbar.puzzleMode}
      </button>
      <button
        type="button"
        data-testid="sandbox-mode-btn"
        onclick={() => onSwitchViewMode("sandbox")}
        class="px-1.5 @sm:px-2.5 py-0.5 font-bold cursor-pointer whitespace-nowrap {viewMode === 'sandbox'
          ? 'bg-[#0055EA] text-white'
          : 'text-gray-800 hover:bg-white/60'}"
      >
        <XpIcon name="lightning" class="inline w-3 h-3" /> {localeStore.t.logicLab.toolbar.freeplaySandbox}
      </button>
    </div>

    {#if viewMode !== "archive"}
      <div class="hidden @sm:block h-4 w-px bg-gray-400 mx-0.5"></div>

      <button
        type="button"
        onclick={onStartSimulation}
        class="px-1.5 @sm:px-2.5 py-0.5 @sm:py-1 text-[10.5px] @sm:text-[11px] font-bold border-2 border-white border-b-gray-600 border-r-gray-600 active:border-t-gray-600 active:border-l-gray-600 active:border-b-white active:border-r-white cursor-pointer whitespace-nowrap {isRunning
          ? 'bg-[#388E3C] text-white'
          : 'bg-[#ECE9D8] text-black hover:bg-green-100'}"
      >
        <XpIcon name="play-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.toolbar.run}
      </button>

      <button
        type="button"
        onclick={onPauseSimulation}
        class="px-1.5 @sm:px-2.5 py-0.5 @sm:py-1 text-[10.5px] @sm:text-[11px] font-bold border-2 border-white border-b-gray-600 border-r-gray-600 active:border-t-gray-600 active:border-l-gray-600 active:border-b-white active:border-r-white cursor-pointer whitespace-nowrap {!isRunning
          ? 'bg-amber-300 text-black'
          : 'bg-[#ECE9D8] text-black hover:bg-amber-100'}"
      >
        <XpIcon name="pause-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.toolbar.pause}
      </button>

      <button
        type="button"
        data-testid="reset-wires-btn"
        onclick={onResetWires}
        class="px-1.5 @sm:px-2.5 py-0.5 @sm:py-1 text-[10.5px] @sm:text-[11px] font-bold bg-[#ECE9D8] hover:bg-red-100 text-red-900 border-2 border-white border-b-gray-600 border-r-gray-600 active:border-t-gray-600 active:border-l-gray-600 active:border-b-white active:border-r-white cursor-pointer whitespace-nowrap"
      >
        <XpIcon name="arrow-clockwise" class="inline w-3 h-3" /> {localeStore.t.logicLab.toolbar.resetWires}
      </button>

      {#if viewMode === "sandbox" && onClearCanvas}
        <button
          type="button"
          onclick={onClearCanvas}
          class="px-1.5 @sm:px-2 py-0.5 @sm:py-1 text-[10.5px] @sm:text-[11px] font-bold bg-[#ECE9D8] hover:bg-gray-200 text-gray-800 border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer whitespace-nowrap"
        >
          <XpIcon name="trash" class="inline w-3 h-3" /> {localeStore.t.logicLab.toolbar.clear}
        </button>
      {/if}
    {/if}
  </div>

  <!-- Kanan: Status Simulasi, Timer, Total Skor & Handbook -->
  <div class="flex items-center gap-1.5 text-[11px] shrink-0">
    {#if viewMode !== "archive"}
      <div
        class="hidden @lg:flex items-center gap-1.5 px-2 py-0.5 bg-white border border-[#7F9DB9] font-mono text-[10.5px]"
      >
        <span class="text-gray-600">{localeStore.t.logicLab.toolbar.voltageLabel}</span>
        <span
          class="font-bold {isRunning ? 'text-emerald-700' : 'text-amber-700'}"
        >
          {isRunning ? localeStore.t.logicLab.toolbar.voltageActive : localeStore.t.logicLab.toolbar.voltageStandby}
        </span>
      </div>
    {/if}

    {#if viewMode === "puzzle"}
      <div
        class="px-2 py-0.5 bg-[#0F172A] text-[#00FF66] border border-slate-600 font-mono text-[10.5px] whitespace-nowrap"
      >
        <XpIcon name="stopwatch" class="inline w-3 h-3" /> {formattedClock}
      </div>
    {/if}

    <div
      class="px-2 py-0.5 bg-[#0F172A] text-amber-300 border border-slate-600 font-mono text-[10.5px] font-bold whitespace-nowrap"
    >
      <XpIcon name="trophy" class="inline w-3 h-3" /> {totalScore.toLocaleString()} pts
    </div>

    <button
      type="button"
      onclick={onOpenHandbook}
      class="px-2 py-0.5 @sm:py-1 text-[11px] font-bold bg-[#ECE9D8] hover:bg-blue-100 text-[#003399] border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer whitespace-nowrap"
      title={localeStore.t.logicLab.toolbar.handbookTooltip}
    >
      <XpIcon name="book" class="inline w-3 h-3" /> <span class="hidden @sm:inline">101</span>
    </button>
  </div>
</div>
