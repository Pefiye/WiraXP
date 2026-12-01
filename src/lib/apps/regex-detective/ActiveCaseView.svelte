<script lang="ts">
  import {
    calculateArcadeScore,
    evaluateRegex,
    REGEX_HELPER_TOKENS,
    type CaseData,
    type RegexDetectiveStats,
  } from "./regexEngine";
  import { playErrorSound, playTokenClick } from "./retroSound";
  import XpIcon from "../../components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    caseData: CaseData;
    stats: RegexDetectiveStats;
    showCheatsheet: boolean;
    showTargetRadar: boolean;
    inputPattern: string;
    resetCounter: number;
    streak: number;
    onBackToArchive: () => void;
    onOpenHandbook: () => void;
    onToggleTargetRadar: () => void;
    onFailAttempt: () => void;
    onCaseSolved: (payload: {
      caseId: number;
      score: number;
      elapsedSeconds: number;
      hintsUsed: number;
    }) => void;
  }

  let {
    caseData,
    stats,
    showCheatsheet,
    showTargetRadar,
    inputPattern = $bindable(""),
    resetCounter,
    streak,
    onBackToArchive,
    onOpenHandbook,
    onToggleTargetRadar,
    onFailAttempt,
    onCaseSolved,
  }: Props = $props();

  let elapsedSeconds = $state(0);
  let hintsUsed = $state(0);
  let feedbackBanner = $state<{
    type: "error" | "warning" | "info";
    text: string;
  } | null>(null);
  let mobileTab = $state<"evidence" | "mission">("evidence");
  let inputElement: HTMLInputElement | undefined = $state();

  let isShaking = $state(false);
  let failStampOverlay = $state<{ title: string; subtitle: string } | null>(
    null,
  );
  let shakeTimeout: ReturnType<typeof setTimeout> | undefined;
  let stampTimeout: ReturnType<typeof setTimeout> | undefined;

  let evaluation = $derived(
    evaluateRegex(inputPattern, caseData, showTargetRadar),
  );
  let liveScore = $derived(
    calculateArcadeScore(elapsedSeconds, hintsUsed, caseData.basePoints),
  );

  $effect(() => {
    void caseData.id;
    void resetCounter;
    elapsedSeconds = 0;
    hintsUsed = 0;
    feedbackBanner = null;
    failStampOverlay = null;
    mobileTab = "evidence";
  });

  $effect(() => {
    const interval = setInterval(() => {
      elapsedSeconds += 1;
    }, 1000);

    return () => clearInterval(interval);
  });

  function formatTimer(totalSec: number): string {
    const mins = Math.floor(totalSec / 60)
      .toString()
      .padStart(2, "0");
    const secs = (totalSec % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }

  function triggerFailureFeedback(
    stampTitle: string,
    stampSubtitle: string,
    bannerText: string,
    type: "error" | "warning",
  ) {
    playErrorSound();
    onFailAttempt();

    feedbackBanner = { type, text: bannerText };
    failStampOverlay = { title: stampTitle, subtitle: stampSubtitle };

    isShaking = false;
    clearTimeout(shakeTimeout);
    clearTimeout(stampTimeout);

    requestAnimationFrame(() => {
      isShaking = true;
    });

    shakeTimeout = setTimeout(() => {
      isShaking = false;
    }, 520);

    stampTimeout = setTimeout(() => {
      failStampOverlay = null;
    }, 1350);
  }

  function insertToken(token: string) {
    playTokenClick();
    inputPattern = `${inputPattern}${token}`;
    feedbackBanner = null;
    inputElement?.focus();
  }

  function revealNextHint() {
    if (hintsUsed >= caseData.hints.length) {
      feedbackBanner = {
        type: "info",
        text: localeStore.t.regexDetective.failure.allHintsUsed,
      };
      return;
    }
    playTokenClick();
    hintsUsed += 1;
    feedbackBanner = null;
  }

  function handleTestMatch() {
    if (!inputPattern.trim()) {
      triggerFailureFeedback(
        localeStore.t.regexDetective.failure.emptyQuery.title,
        localeStore.t.regexDetective.failure.emptyQuery.subtitle,
        localeStore.t.regexDetective.failure.emptyQuery.banner,
        "warning",
      );
      return;
    }

    if (!evaluation.isValidRegex) {
      triggerFailureFeedback(
        localeStore.t.regexDetective.failure.syntaxError.title,
        localeStore.t.regexDetective.failure.syntaxError.subtitle,
        localeStore.t.regexDetective.failure.syntaxError.banner,
        "error",
      );
      return;
    }

    if (evaluation.hasFalseLeads) {
      triggerFailureFeedback(
        localeStore.t.regexDetective.failure.falseLead.title,
        localeStore.t.regexDetective.failure.falseLead.subtitle,
        localeStore.t.regexDetective.failure.falseLead.banner,
        "error",
      );
      return;
    }

    if (!evaluation.isSolved) {
      const inc = localeStore.t.regexDetective.failure.incomplete(evaluation.matchCount, evaluation.expectedCount);
      triggerFailureFeedback(
        inc.title,
        inc.subtitle,
        inc.banner,
        "warning",
      );
      return;
    }

    feedbackBanner = null;
    failStampOverlay = null;
    onCaseSolved({
      caseId: caseData.id,
      score: liveScore,
      elapsedSeconds,
      hintsUsed,
    });
  }
</script>

<div
  class="relative flex flex-col h-full bg-[#ECE9D8] text-black select-none transition-colors {isShaking
    ? 'xp-shake bg-red-100/70'
    : ''}"
  data-testid="active-case-view"
>
  {#if failStampOverlay}
    <div
      class="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-red-950/15 animate-fade-in"
    >
      <div
        class="border-4 border-red-600 bg-white/95 px-6 py-3 shadow-2xl -rotate-6 text-center xp-stamp-pop"
      >
        <div
          class="text-xl @sm:text-2xl font-black tracking-widest text-red-600 uppercase"
        >
          <XpIcon name="x-circle-fill" class="inline w-3 h-3" /> {failStampOverlay.title}
        </div>
        <div class="text-xs font-bold text-gray-800 mt-0.5">
          {failStampOverlay.subtitle}
        </div>
      </div>
    </div>
  {/if}

  <!-- Top Bar Navigasi Kasus -->
  <div
    class="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-[#D4D0C8] border-b border-gray-400 text-xs shrink-0"
  >
    <div class="flex items-center gap-2 min-w-0">
      <button
        type="button"
        class="shrink-0 px-2 py-1 font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 active:border-t-gray-500 active:border-l-gray-500 active:border-b-white active:border-r-white cursor-pointer"
        onclick={onBackToArchive}
        data-testid="back-to-archive-btn"
      >
        <XpIcon name="arrow-left" class="inline w-3 h-3" />
        <span class="hidden @sm:inline">{localeStore.t.regexDetective.evidenceLocker}</span>
        <span class="@sm:hidden">{localeStore.t.regexDetective.backToArchive}</span>
      </button>
      <span class="font-bold text-[#0055EA] truncate" title="{caseData.codeName}: {caseData.title}"
        >{caseData.codeName}: {localeStore.t.regexDetective.cases[caseData.id]?.title ?? caseData.title}</span
      >
      <span
        class="hidden @lg:inline-block shrink-0 px-1.5 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300"
      >
        {caseData.difficulty}
      </span>
    </div>

    <div class="flex items-center gap-2 shrink-0">
      {#if streak > 0}
        <span
          class="px-2 py-0.5 text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-400"
        >
          <XpIcon name="fire" class="inline w-3 h-3" /> ×{streak}
        </span>
      {/if}
      <span class="hidden @xl:inline text-gray-700">
        {localeStore.t.regexDetective.detective} <strong>{stats.callSign}</strong>
      </span>
      <button
        type="button"
        class="px-2 py-1 font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 cursor-pointer"
        onclick={onOpenHandbook}
      >
        <XpIcon name="book" class="inline w-3 h-3" />
        <span class="hidden @md:inline">{localeStore.t.regexDetective.fieldManual}</span>
      </button>
    </div>
  </div>

  <!-- Tab Switcher Khusus Window Sempit (< 672px) -->
  <div
    class="flex @2xl:hidden border-b border-gray-400 bg-[#D4D0C8] px-2 pt-1 gap-1 text-xs shrink-0"
  >
    <button
      type="button"
      class="px-3 py-1 font-bold border border-b-0 rounded-t cursor-pointer {mobileTab ===
      'evidence'
        ? 'bg-white text-[#0055EA]'
        : 'bg-[#ECE9D8] text-gray-700'}"
      onclick={() => (mobileTab = "evidence")}
    >
      <XpIcon name="file-earmark" class="inline w-3 h-3" /> Evidence Log ({evaluation.matchCount}/{evaluation.expectedCount})
    </button>
    <button
      type="button"
      class="px-3 py-1 font-bold border border-b-0 rounded-t cursor-pointer {mobileTab ===
      'mission'
        ? 'bg-white text-[#0055EA]'
        : 'bg-[#ECE9D8] text-gray-700'}"
      onclick={() => (mobileTab = "mission")}
    >
      <XpIcon name="bullseye" class="inline w-3 h-3" /> Mission & Cracker
    </button>
  </div>

  <!-- Area Kerja Utama 2-Panel -->
  <div class="flex-1 flex flex-col @2xl:flex-row gap-2 p-2 overflow-hidden min-h-0">
    <!-- PANEL KIRI (58%): Viewer Dokumen Bukti -->
    <div
      class="{mobileTab === 'evidence'
        ? 'flex'
        : 'hidden'} @2xl:flex @2xl:w-[58%] flex-1 @2xl:flex-initial flex-col min-h-0 bg-white border-2 {isShaking
        ? 'border-red-500'
        : 'border-gray-500 border-b-white border-r-white'} overflow-hidden transition-colors"
    >
      <div
        class="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#0055EA] text-white text-xs font-bold shrink-0"
      >
        <span class="truncate">CONFIDENTIAL — {caseData.fileName}</span>
        <button
          type="button"
          class="shrink-0 px-2 py-0.5 text-[10px] font-bold rounded-xs border {showTargetRadar
            ? 'bg-sky-200 text-blue-950 border-white'
            : 'bg-blue-800 text-blue-200 border-blue-400'} cursor-pointer"
          onclick={onToggleTargetRadar}
          title={localeStore.t.regexDetective.radarLabel}
        >
          <XpIcon name="eye" class="inline w-3 h-3" /> {localeStore.t.regexDetective.radar} {showTargetRadar ? "ON" : "OFF"}
        </button>
      </div>

      <div
        class="flex-1 p-3 @md:p-4 overflow-y-auto font-mono text-xs @md:text-sm leading-relaxed select-text bg-[#FAFAFA]"
      >
        <pre
          class="whitespace-pre-wrap break-words font-mono"
          data-testid="evidence-log-viewer">{@html evaluation.formattedHtml}</pre>
      </div>

      <div
        class="px-3 py-1.5 bg-[#ECE9D8] border-t border-gray-300 text-[11px] text-gray-700 flex flex-wrap items-center justify-between gap-2 shrink-0"
      >
        <div class="flex flex-wrap items-center gap-2.5">
          <span>
            <span
              class="inline-block w-2.5 h-2.5 bg-sky-400/20 border-b border-dashed border-sky-600 align-middle"
            ></span> {localeStore.t.regexDetective.target}
          </span>
          <span>
            <span
              class="inline-block w-2.5 h-2.5 bg-yellow-300 border border-yellow-600 align-middle"
            ></span> {localeStore.t.regexDetective.captured}
          </span>
          <span>
            <span
              class="inline-block w-2.5 h-2.5 bg-red-500 border border-red-800 align-middle"
            ></span> {localeStore.t.regexDetective.trap}
          </span>
        </div>
        <span>
          Status:
          {#if !evaluation.isValidRegex}
            <strong class="text-red-600">{localeStore.t.regexDetective.syntaxError}</strong>
          {:else if evaluation.hasFalseLeads}
            <strong class="text-red-600">{localeStore.t.regexDetective.falseLeadCaptured}</strong>
          {:else if evaluation.isSolved}
            <strong class="text-green-700">{localeStore.t.regexDetective.readyToVerify}</strong>
          {:else}
            <strong>{localeStore.t.regexDetective.scanning}</strong>
          {/if}
        </span>
      </div>
    </div>

    <!-- PANEL KANAN (42%): Misi, Timer, Input Box, Tombol Aksi -->
    <div
      class="{mobileTab === 'mission'
        ? 'flex'
        : 'hidden'} @2xl:flex @2xl:w-[42%] flex-1 @2xl:flex-initial flex-col gap-2 overflow-y-auto min-h-0"
    >
      <div class="bg-white border border-gray-400 p-2.5 @md:p-3 flex flex-col gap-2 shrink-0">
        <div
          class="text-xs font-bold text-[#0055EA] uppercase border-b border-gray-200 pb-1"
        >
          {localeStore.t.regexDetective.missionStatus}
        </div>

        <p class="text-xs text-gray-800 leading-relaxed">{localeStore.t.regexDetective.cases[caseData.id]?.briefing ?? caseData.briefing}</p>

        <div
          class="bg-blue-50 border border-blue-200 p-2 text-xs text-blue-950"
        >
          <strong>{localeStore.t.regexDetective.clue}</strong>
          {caseData.clueHintText}
        </div>

        <div class="grid grid-cols-3 gap-1.5 text-center text-xs pt-0.5">
          <div class="bg-[#ECE9D8] border border-gray-400 p-1.5">
            <div class="text-[10px] text-gray-600">{localeStore.t.regexDetective.cluesMatched}</div>
            <div
              class="font-bold {evaluation.hasFalseLeads
                ? 'text-red-600'
                : evaluation.isSolved
                  ? 'text-green-700'
                  : 'text-black'}"
              data-testid="match-counter"
            >
              {evaluation.matchCount} / {evaluation.expectedCount}
            </div>
          </div>
          <div class="bg-[#ECE9D8] border border-gray-400 p-1.5">
            <div class="text-[10px] text-gray-600">{localeStore.t.regexDetective.timer}</div>
            <div class="font-bold font-mono">{formatTimer(elapsedSeconds)}</div>
          </div>
          <div class="bg-[#ECE9D8] border border-gray-400 p-1.5">
            <div class="text-[10px] text-gray-600">{localeStore.t.regexDetective.estScore}</div>
            <div class="font-bold text-green-700">{liveScore}</div>
          </div>
        </div>
      </div>

      <div
        class="bg-white border border-gray-400 p-2.5 @md:p-3 flex flex-col gap-2 flex-1"
      >
        <label
          for="regex-pattern-input"
          class="text-xs font-bold text-gray-800"
        >
          {localeStore.t.regexDetective.patternCracker}
        </label>

        <div
          class="flex items-center bg-white border-2 {!evaluation.isValidRegex ||
          evaluation.hasFalseLeads ||
          isShaking
            ? 'border-red-500 bg-red-50/40'
            : evaluation.isSolved
              ? 'border-green-600 bg-green-50/30'
              : 'border-[#0055EA]'} px-2 py-1.5 font-mono text-sm transition-colors"
        >
          <span class="text-gray-400 mr-1">/</span>
          <input
            id="regex-pattern-input"
            bind:this={inputElement}
            bind:value={inputPattern}
            type="text"
            placeholder={localeStore.t.regexDetective.regexInputPlaceholder}
            autocomplete="off"
            spellcheck="false"
            class="w-full focus:outline-none font-mono text-black bg-transparent"
            data-testid="regex-input"
            onkeydown={(e) => {
              if (e.key === "Enter") handleTestMatch();
            }}
          />
          <span class="text-gray-400 ml-1">/g</span>
        </div>

        {#if !evaluation.isValidRegex}
          <p class="text-[11px] text-red-600 font-semibold">
            <XpIcon name="exclamation-triangle" class="inline w-3 h-3" /> {evaluation.errorMessage}
          </p>
        {/if}

        {#if feedbackBanner}
          <div
            class="p-2 text-xs border font-medium {feedbackBanner.type ===
            'error'
              ? 'bg-red-100 border-red-400 text-red-900'
              : feedbackBanner.type === 'warning'
                ? 'bg-amber-50 border-amber-400 text-amber-950'
                : 'bg-blue-50 border-blue-300 text-blue-900'}"
          >
            {feedbackBanner.text}
          </div>
        {/if}

        {#if hintsUsed > 0}
          <div
            class="bg-yellow-50 border border-yellow-300 p-2 text-xs space-y-1"
          >
            <div class="font-bold text-yellow-900">
              <XpIcon name="lightbulb-fill" class="inline w-3 h-3" /> {localeStore.t.regexDetective.hintsTitle} ({hintsUsed}/{caseData.hints.length}):
            </div>
            {#each caseData.hints.slice(0, hintsUsed) as hint, idx}
              <p class="text-yellow-950">{idx + 1}. {hint}</p>
            {/each}
          </div>
        {/if}

        <div class="flex flex-wrap gap-2 mt-auto pt-2">
          <button
            type="button"
            class="flex-1 py-2 px-3 text-xs font-bold text-white bg-[#388E3C] hover:bg-[#2E7D32] border-2 border-green-200 border-b-green-900 border-r-green-900 active:border-t-green-900 active:border-l-green-900 cursor-pointer"
            onclick={handleTestMatch}
            data-testid="test-match-btn"
          >
            <XpIcon name="check" class="inline w-3 h-3" /> {localeStore.t.regexDetective.testMatchBtn}
          </button>

          <button
            type="button"
            class="py-2 px-3 text-xs font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 disabled:opacity-50 cursor-pointer"
            onclick={revealNextHint}
            disabled={hintsUsed >= caseData.hints.length}
            data-testid="hint-btn"
          >
            <XpIcon name="lightbulb-fill" class="inline w-3 h-3" /> {localeStore.t.regexDetective.hintBtn}
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- BAR BAWAH: Tray Balok Helper Token -->
  {#if showCheatsheet}
    <div
      class="px-2.5 py-1.5 bg-[#D4D0C8] border-t border-gray-400 flex items-center gap-2 text-xs shrink-0 overflow-x-auto"
    >
      <span class="font-bold text-gray-800 shrink-0 hidden @lg:inline"
        >{localeStore.t.regexDetective.toolPalette}</span
      >
      <div class="flex items-center gap-1.5 shrink-0">
        {#each REGEX_HELPER_TOKENS as item}
          <button
            type="button"
            title={item.desc}
            class="px-2 py-0.5 font-mono text-xs font-bold bg-[#ECE9D8] hover:bg-blue-50 border-2 border-white border-b-gray-500 border-r-gray-500 active:border-t-gray-500 active:border-l-gray-500 cursor-pointer shrink-0"
            onclick={() => insertToken(item.token)}
            data-testid={`token-chip-${item.token}`}
          >
            {item.label}
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  @keyframes xpShake {
    0%,
    100% {
      transform: translateX(0);
    }
    15% {
      transform: translateX(-8px) rotate(-0.4deg);
    }
    30% {
      transform: translateX(8px) rotate(0.4deg);
    }
    45% {
      transform: translateX(-6px);
    }
    60% {
      transform: translateX(6px);
    }
    75% {
      transform: translateX(-3px);
    }
  }

  @keyframes stampPop {
    0% {
      transform: scale(2.1) rotate(-14deg);
      opacity: 0;
    }
    65% {
      transform: scale(0.95) rotate(-5deg);
      opacity: 1;
    }
    100% {
      transform: scale(1) rotate(-6deg);
      opacity: 1;
    }
  }

  .xp-shake {
    animation: xpShake 0.45s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  }

  .xp-stamp-pop {
    animation: stampPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
</style>
