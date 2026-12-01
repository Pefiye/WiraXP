<script lang="ts">
  import {
    validateFlexboxAlignment,
    validatePipelineOrder,
    type StationNode,
  } from "./roadmapEngine";
  import {
    playCardSnapSound,
    playErrorSound,
    playGatePassSound,
  } from "./retroSound";
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    station: StationNode;
    timeRemaining: number;
    hintsUsed: number;
    totalXp: number;
    onUseHint: () => void;
    onCompleteStation: () => void;
  }

  let {
    station,
    timeRemaining,
    hintsUsed,
    totalXp,
    onUseHint,
    onCompleteStation,
  }: Props = $props();

  let placedSlots = $state<Array<string | null>>([null, null, null]);
  let draggedCardId = $state<string | null>(null);

  let currentScenarioIdx = $state<number>(0);
  let routedCount = $state<number>(0);
  let lastGateFeedback = $state<string | null>(null);

  let flexJustify = $state<"flex-start" | "center" | "flex-end">("flex-start");
  let flexAlign = $state<"flex-start" | "center" | "flex-end">("flex-start");

  let feedbackBanner = $state<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  let shakeError = $state<boolean>(false);

  $effect(() => {
    void station.id;
    placedSlots = [null, null, null];
    draggedCardId = null;
    currentScenarioIdx = 0;
    routedCount = 0;
    lastGateFeedback = null;
    flexJustify = station.flexboxConfig?.initialJustify ?? "flex-start";
    flexAlign = station.flexboxConfig?.initialAlign ?? "flex-start";
    feedbackBanner = null;
    shakeError = false;
  });

  let formattedTime = $derived.by(() => {
    const mins = Math.floor(Math.max(0, timeRemaining) / 60);
    const secs = Math.max(0, timeRemaining) % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  });

  let progressStepCount = $derived.by(() => {
    if (station.puzzleType === "pipeline-order") {
      return placedSlots.filter(Boolean).length;
    }
    if (station.puzzleType === "http-gate") {
      return routedCount;
    }
    if (station.puzzleType === "flexbox-align" && station.flexboxConfig) {
      let matched = 0;
      if (flexJustify === station.flexboxConfig.targetJustify) matched++;
      if (flexAlign === station.flexboxConfig.targetAlign) matched++;
      return matched;
    }
    return 0;
  });

  let totalStepCount = $derived.by(() => {
    if (station.puzzleType === "pipeline-order") return 3;
    if (station.puzzleType === "http-gate")
      return station.httpScenarios?.length ?? 3;
    return 2;
  });

  function triggerShakeError(msg: string) {
    playErrorSound();
    feedbackBanner = { type: "error", text: msg };
    shakeError = false;
    requestAnimationFrame(() => {
      shakeError = true;
    });
  }

  function placeCardInSlot(slotIdx: number, cardId: string) {
    const next = [...placedSlots];
    const existingIdx = next.indexOf(cardId);
    if (existingIdx !== -1) {
      next[existingIdx] = null;
    }
    next[slotIdx] = cardId;
    placedSlots = next;
    feedbackBanner = null;
    playCardSnapSound();
  }

  function handleCardClick(cardId: string) {
    const alreadyIdx = placedSlots.indexOf(cardId);
    if (alreadyIdx !== -1) {
      const next = [...placedSlots];
      next[alreadyIdx] = null;
      placedSlots = next;
      return;
    }
    const firstEmpty = placedSlots.findIndex((s) => s === null);
    if (firstEmpty !== -1) {
      placeCardInSlot(firstEmpty, cardId);
    }
  }

  function handleSlotDrop(e: DragEvent, slotIdx: number) {
    e.preventDefault();
    const cardId = e.dataTransfer?.getData("text/plain") || draggedCardId;
    if (!cardId) return;
    placeCardInSlot(slotIdx, cardId);
    draggedCardId = null;
  }

  function handleSelectHttpGate(code: string) {
    const scenarios = station.httpScenarios ?? [];
    const current = scenarios[currentScenarioIdx];
    if (!current) return;

    if (code === current.correctCode) {
      playGatePassSound();
      feedbackBanner = null;
      const nextRouted = routedCount + 1;
      routedCount = nextRouted;
      lastGateFeedback = localeStore.t.roadmapQuest.puzzle.packetPassedGate(
        currentScenarioIdx + 1,
        current.endpoint,
        code,
      );

      if (nextRouted >= scenarios.length) {
        onCompleteStation();
      } else {
        currentScenarioIdx += 1;
      }
    } else {
      triggerShakeError(
        localeStore.t.roadmapQuest.puzzle.wrongGateError(code, current.prompt),
      );
    }
  }

  function handleVerify() {
    if (station.puzzleType === "pipeline-order") {
      const result = validatePipelineOrder(
        placedSlots,
        station.correctOrder ?? [],
        localeStore.current,
      );
      if (result.isValid) {
        onCompleteStation();
      } else {
        triggerShakeError(result.message);
      }
      return;
    }

    if (station.puzzleType === "flexbox-align" && station.flexboxConfig) {
      const result = validateFlexboxAlignment(
        flexJustify,
        flexAlign,
        station.flexboxConfig,
        localeStore.current,
      );
      if (result.isValid) {
        onCompleteStation();
      } else {
        triggerShakeError(result.message);
      }
    }
  }

  function getCardLabel(cardId: string | null): string {
    if (!cardId) return "";
    return station.pipelineCards?.find((c) => c.id === cardId)?.label ?? cardId;
  }
</script>

<aside
  class="flex flex-col h-full bg-[#F5F4EE] border-2 border-white border-b-[#808080] border-r-[#808080] overflow-hidden select-none {shakeError
    ? 'animate-shake'
    : ''}"
  data-testid="mini-puzzle-panel"
>
  <!-- Header Biru XP -->
  <div
    class="px-3 py-1.5 bg-gradient-to-r from-[#8BA7DF] to-[#B7C9EE] border-b border-[#808080] text-[#0F2C6B] font-bold text-xs flex items-center justify-between"
  >
    <span>{localeStore.t.roadmapQuest.activeMicroPuzzle}</span>
    <span class="text-[10px] font-mono bg-white/70 px-1.5 py-0.5 rounded-xs">
      {station.codeLabel}
    </span>
  </div>

  <div class="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
    <!-- Judul Misi -->
    <div>
      <h3 class="font-bold text-sm text-[#1E3A8A] leading-snug">
        {localeStore.t.roadmapQuest.missionOrder(station.order, station.title)}
      </h3>
      <p class="text-[11px] text-gray-600">{station.category}</p>
    </div>

    <!-- Kotak Panduan Cara Bermain -->
    <div class="bg-[#EEF4FF] border border-[#93B4F5] p-2 space-y-1">
      <div
        class="text-[9.5px] font-extrabold tracking-wider text-[#0F2C6B] uppercase"
      >
        <span class="inline-flex items-center gap-1"><XpIcon name="book" size={10} /></span> {localeStore.t.roadmapQuest.howToPlayTitle}
      </div>
      <ol
        class="list-decimal pl-4 space-y-0.5 text-[10.5px] text-slate-800 leading-snug"
      >
        {#each station.howToPlay as step}
          <li>{step}</li>
        {/each}
      </ol>
    </div>

    <!-- Timer LCD & Progress Bar -->
    <div class="grid grid-cols-2 gap-2 items-center">
      <div>
        <div class="text-[9.5px] font-bold text-gray-600 mb-0.5">{localeStore.t.roadmapQuest.timeLabel}</div>
        <div
          class="px-2 py-1 bg-[#18261B] border-2 border-gray-500 text-[#4ADE80] font-mono font-bold text-sm text-center tracking-wider"
        >
          [ {formattedTime} ]
        </div>
      </div>
      <div>
        <div class="text-[9.5px] font-bold text-gray-600 mb-0.5">
          {localeStore.t.roadmapQuest.progressLabel(progressStepCount, totalStepCount)}
        </div>
        <div class="h-6 bg-white border border-gray-400 p-1 flex gap-1">
          {#each Array.from({ length: totalStepCount }) as _, idx}
            <div
              class="flex-1 h-full transition-colors {idx < progressStepCount
                ? 'bg-[#2E8B57]'
                : 'bg-gray-200'}"
            ></div>
          {/each}
        </div>
      </div>
    </div>

    <!-- MODE 1: PIPELINE ORDER -->
    {#if station.puzzleType === "pipeline-order" && station.pipelineSlots && station.pipelineCards}
      <div class="space-y-1.5">
        {#each station.pipelineSlots as slot, idx}
          {@const assignedId = placedSlots[idx]}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            ondragover={(e) => e.preventDefault()}
            ondrop={(e) => handleSlotDrop(e, idx)}
            class="border-2 border-dashed p-2 transition-colors {assignedId
              ? 'bg-[#F0F9F4] border-[#2E8B57]'
              : 'bg-white border-gray-400'}"
          >
            <div
              class="flex items-center justify-between text-[10px] font-bold text-slate-700 mb-1"
            >
              <span>[ {slot.title} ]</span>
              {#if assignedId}
                <button
                  type="button"
                  class="text-[9.5px] text-red-600 hover:underline cursor-pointer"
                  onclick={() => {
                    const next = [...placedSlots];
                    next[idx] = null;
                    placedSlots = next;
                  }}
                >
                  {localeStore.t.roadmapQuest.puzzle.remove}
                </button>
              {/if}
            </div>

            {#if assignedId}
              <div
                class="px-2 py-1.5 bg-[#DCFCE7] border border-[#166534] font-mono text-[11px] font-bold text-[#14532D] flex items-center justify-between gap-2"
              >
                <span class="break-words min-w-0">[ {getCardLabel(assignedId)} ]</span>
                <span class="shrink-0"><XpIcon name="check" size={9} /></span>
              </div>
            {:else}
              <div class="py-0.5 text-[10px] text-gray-400 italic">
                {slot.placeholder}
              </div>
            {/if}
          </div>
        {/each}
      </div>

      <div class="pt-1 space-y-1.5">
        <div
          class="text-[9.5px] font-extrabold tracking-wider text-gray-600 uppercase"
        >
          {localeStore.t.roadmapQuest.puzzle.clickCardToInsert}
        </div>
        {#each station.pipelineCards as card (card.id)}
          {@const isPlaced = placedSlots.includes(card.id)}
          <button
            type="button"
            draggable={!isPlaced}
            ondragstart={(e) => {
              draggedCardId = card.id;
              e.dataTransfer?.setData("text/plain", card.id);
            }}
            onclick={() => handleCardClick(card.id)}
            class="w-full text-left px-2.5 py-2 font-mono text-[11px] border flex items-center justify-between gap-2 transition-all cursor-pointer {isPlaced
              ? 'bg-gray-200 border-gray-300 text-gray-500'
              : 'bg-[#1A2E1D] hover:bg-[#243E28] border-[#0F1F12] text-[#A7F3D0] shadow-2xs'}"
          >
            <span class="break-words min-w-0">⋮⋮ [ {card.label} ]</span>
            <span class="text-[9px] font-sans font-bold uppercase shrink-0">
              {isPlaced ? localeStore.t.roadmapQuest.puzzle.placed : localeStore.t.roadmapQuest.puzzle.selectPlus}
            </span>
          </button>
        {/each}
      </div>

      <!-- MODE 2: HTTP GATE SIMULATOR -->
    {:else if station.puzzleType === "http-gate" && station.httpScenarios && station.httpGates}
      {@const activeScenario = station.httpScenarios[currentScenarioIdx]}
      <div class="space-y-2">
        {#if lastGateFeedback}
          <div
            class="px-2 py-1 bg-emerald-50 border border-emerald-400 text-[10.5px] text-emerald-900 font-semibold"
          >
            {lastGateFeedback}
          </div>
        {/if}

        {#if activeScenario}
          <div
            class="bg-[#0F172A] text-white border-2 border-slate-600 p-2.5 space-y-1.5"
          >
            <div
              class="flex items-center justify-between text-[9.5px] font-mono text-amber-300"
            >
              <span
                >{localeStore.t.roadmapQuest.puzzle.packetOf(
                  currentScenarioIdx + 1,
                  station.httpScenarios.length,
                )}</span
              >
              <span>{activeScenario.endpoint}</span>
            </div>
            <p class="text-[11.5px] font-semibold text-white leading-snug">
              "{activeScenario.prompt}"
            </p>
            <div
              class="flex items-center gap-2 pt-1 text-[10px] font-mono text-emerald-400"
            >
              <span class="inline-flex items-center gap-1"><XpIcon name="globe" size={9} /></span> Browser
              <span
                class="flex-1 border-b border-dashed border-emerald-500 text-center"
              >
                ──[<XpIcon name="box" size={9} />]──<XpIcon name="arrow-right-short" size={9} />
              </span>
              <span class="inline-flex items-center gap-1"><XpIcon name="laptop" size={9} /></span> Server
            </div>
          </div>
        {/if}

        <div
          class="text-[9.5px] font-extrabold tracking-wider text-gray-600 uppercase"
        >
          {localeStore.t.roadmapQuest.puzzle.chooseRightGate}
        </div>
        <div class="space-y-1.5">
          {#each station.httpGates as gate (gate.code)}
            <button
              type="button"
              data-testid={`http-gate-${gate.code}`}
              onclick={() => handleSelectHttpGate(gate.code)}
              class="w-full py-2 px-2.5 bg-[#1A2E1D] hover:bg-[#26422A] active:scale-[0.99] text-[#A7F3D0] border border-[#0F1F12] font-mono text-[11px] flex items-center justify-between cursor-pointer transition-transform"
            >
              <div class="text-left">
                <div class="font-bold">[ {gate.label} ]</div>
                <div class="text-[9.5px] font-sans text-emerald-200/80">
                  {gate.desc}
                </div>
              </div>
              <span class="font-bold text-xs shrink-0 inline-flex items-center gap-1">{localeStore.t.roadmapQuest.puzzle.selectGate} <XpIcon name="arrow-right-short" size={9} /></span>
            </button>
          {/each}
        </div>
      </div>

      <!-- MODE 3: FLEXBOX WAREHOUSE SIMULATOR -->
    {:else if station.puzzleType === "flexbox-align" && station.flexboxConfig}
      <div class="space-y-2">
        <div
          class="relative h-28 bg-[#1E293B] border-2 border-slate-600 p-2 flex transition-all duration-300"
          style="justify-content: {flexJustify}; align-items: {flexAlign};"
        >
          <div
            class="absolute inset-2 pointer-events-none flex"
            style="justify-content: {station.flexboxConfig
              .targetJustify}; align-items: {station.flexboxConfig
              .targetAlign};"
          >
            <div
              class="px-2 py-1 border-2 border-dashed border-amber-400 text-[9px] font-mono text-amber-300 bg-amber-400/10"
            >
              {localeStore.t.roadmapQuest.puzzle.targetZone}
            </div>
          </div>

          <div
            class="relative z-10 px-2 py-1 bg-amber-300 border-2 border-amber-700 text-black font-mono font-bold text-[10px] shadow-md transition-all flex items-center gap-1"
          >
            {#if station.flexboxConfig.itemIcon}
              <XpIcon name={station.flexboxConfig.itemIcon} class="w-3 h-3 inline" />
            {/if}
            <span>{station.flexboxConfig.itemLabel}</span>
          </div>
        </div>

        <div class="space-y-1.5 bg-white border border-gray-300 p-2">
          <div class="text-[10px] font-mono font-bold text-slate-700">
            {localeStore.t.roadmapQuest.puzzle.justifyHorizontal}
          </div>
          <div class="grid grid-cols-3 gap-1">
            {#each ["flex-start", "center", "flex-end"] as val}
              <button
                type="button"
                onclick={() => {
                  flexJustify = val as "flex-start" | "center" | "flex-end";
                  playCardSnapSound();
                }}
                class="py-1 px-1 text-[9.5px] font-mono border cursor-pointer {flexJustify ===
                val
                  ? 'bg-[#0055EA] text-white border-blue-900 font-bold'
                  : 'bg-[#ECE9D8] text-black border-gray-400'}"
              >
                {val}
              </button>
            {/each}
          </div>

          <div class="text-[10px] font-mono font-bold text-slate-700 pt-1">
            {localeStore.t.roadmapQuest.alignVerticalLabel}
          </div>
          <div class="grid grid-cols-3 gap-1">
            {#each ["flex-start", "center", "flex-end"] as val}
              <button
                type="button"
                onclick={() => {
                  flexAlign = val as "flex-start" | "center" | "flex-end";
                  playCardSnapSound();
                }}
                class="py-1 px-1 text-[9.5px] font-mono border cursor-pointer {flexAlign ===
                val
                  ? 'bg-[#0055EA] text-white border-blue-900 font-bold'
                  : 'bg-[#ECE9D8] text-black border-gray-400'}"
              >
                {val}
              </button>
            {/each}
          </div>
        </div>
      </div>
    {/if}

    <!-- Kotak Hint jika aktif -->
    {#if hintsUsed > 0}
      <div
        class="p-2 bg-amber-50 border border-amber-400 text-[10.5px] text-amber-950 leading-snug"
      >
        <strong class="inline-flex items-center gap-1"><XpIcon name="lightbulb" size={10} /> {localeStore.t.roadmapQuest.hintLabel}</strong>
        {station.hint}
      </div>
    {/if}

    <!-- Pesan Error dengan Stempel Penolakan -->
    {#if feedbackBanner}
      <div
        class="p-2 bg-red-50 border-2 border-red-500 text-[10.5px] text-red-900 space-y-1"
      >
        <div
          class="inline-block px-1.5 py-0.5 bg-red-600 text-white font-black text-[9px] uppercase tracking-wider"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="x-octagon" size={9} /></span> {localeStore.t.roadmapQuest.routeRejected}
        </div>
        <div class="font-semibold">{feedbackBanner.text}</div>
      </div>
    {/if}
  </div>

  <!-- Footer Tombol Verifikasi & Hint -->
  <div class="p-2.5 bg-[#ECE9D8] border-t border-gray-400 space-y-1.5">
    {#if station.puzzleType !== "http-gate"}
      <button
        type="button"
        data-testid="verify-puzzle-btn"
        onclick={handleVerify}
        class="w-full py-2 px-3 bg-[#2E7D32] hover:bg-[#256628] text-white font-bold text-xs border-2 border-green-200 border-b-green-950 border-r-green-950 shadow-xs cursor-pointer"
      >
        [<XpIcon name="rocket-fill" size={9} /> {station.verifyButtonLabel}]
      </button>
    {:else}
      <div
        class="w-full py-1.5 px-2 bg-emerald-50 border border-emerald-400 text-center text-[10.5px] font-bold text-emerald-900 flex items-center justify-center gap-1.5"
      >
        <XpIcon name="hand-index" class="w-3 h-3 inline" />
        <span>{localeStore.t.roadmapQuest.clickGreenGateHint}</span>
      </div>
    {/if}

    <button
      type="button"
      data-testid="use-hint-btn"
      disabled={hintsUsed > 0 || totalXp < 50}
      onclick={onUseHint}
      class="w-full py-1.5 px-2 text-[11px] font-bold border border-gray-400 cursor-pointer {hintsUsed >
        0 || totalXp < 50
        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
        : 'bg-white hover:bg-amber-50 text-slate-800'}"
    >
      {#if hintsUsed > 0}
        {localeStore.t.roadmapQuest.hintUnlocked}
      {:else}
        {localeStore.t.roadmapQuest.useHintCost}
      {/if}
    </button>
  </div>
</aside>

<style>
  @keyframes shake {
    0%,
    100% {
      transform: translateX(0);
    }
    20% {
      transform: translateX(-5px);
    }
    40% {
      transform: translateX(5px);
    }
    60% {
      transform: translateX(-4px);
    }
    80% {
      transform: translateX(4px);
    }
  }
  .animate-shake {
    animation: shake 0.35s ease-in-out;
  }
</style>
