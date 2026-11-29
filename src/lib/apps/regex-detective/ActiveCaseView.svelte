<script lang="ts">
  import {
    calculateArcadeScore,
    evaluateRegex,
    REGEX_HELPER_TOKENS,
    type CaseData,
    type RegexDetectiveStats,
  } from "./regexEngine";

  interface Props {
    caseData: CaseData;
    stats: RegexDetectiveStats;
    showCheatsheet: boolean;
    inputPattern: string;
    resetCounter: number;
    onBackToArchive: () => void;
    onOpenHandbook: () => void;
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
    inputPattern = $bindable(""),
    resetCounter,
    onBackToArchive,
    onOpenHandbook,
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

  // Evaluasi regex otomatis setiap kali inputPattern atau caseData berubah
  let evaluation = $derived(evaluateRegex(inputPattern, caseData));
  let liveScore = $derived(
    calculateArcadeScore(elapsedSeconds, hintsUsed, caseData.basePoints),
  );

  // Reset state lokal saat berpindah kasus atau saat menu "Reset Case" ditekan
  $effect(() => {
    void caseData.id;
    void resetCounter;
    elapsedSeconds = 0;
    hintsUsed = 0;
    feedbackBanner = null;
    mobileTab = "evidence";
  });

  // Timer arcade berjalan tiap detik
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

  function insertToken(token: string) {
    inputPattern = `${inputPattern}${token}`;
    feedbackBanner = null;
    inputElement?.focus();
  }

  function revealNextHint() {
    if (hintsUsed >= caseData.hints.length) {
      feedbackBanner = {
        type: "info",
        text: "Semua hint untuk kasus ini sudah dibuka.",
      };
      return;
    }
    hintsUsed += 1;
    feedbackBanner = null;
  }

  function handleTestMatch() {
    if (!inputPattern.trim()) {
      feedbackBanner = {
        type: "warning",
        text: "Masukkan pola RegEx terlebih dahulu atau klik balok bantuan di bawah.",
      };
      return;
    }

    if (!evaluation.isValidRegex) {
      feedbackBanner = {
        type: "error",
        text: `Sintaks RegEx tidak valid: ${evaluation.errorMessage ?? "Periksa tanda kurung/escape."}`,
      };
      return;
    }

    if (evaluation.hasFalseLeads) {
      feedbackBanner = {
        type: "warning",
        text: "Pola terlalu luas! Ada teks jebakan (false lead) yang ikut tersorot.",
      };
      return;
    }

    if (!evaluation.isSolved) {
      feedbackBanner = {
        type: "warning",
        text: `Baru ${evaluation.matchCount} dari ${evaluation.expectedCount} target clue yang cocok.`,
      };
      return;
    }

    feedbackBanner = null;
    onCaseSolved({
      caseId: caseData.id,
      score: liveScore,
      elapsedSeconds,
      hintsUsed,
    });
  }
</script>

<div
  class="flex flex-col h-full bg-[#ECE9D8] text-black select-none"
  data-testid="active-case-view"
>
  <!-- Top Bar Navigasi Kasus -->
  <div
    class="flex items-center justify-between px-3 py-1.5 bg-[#D4D0C8] border-b border-gray-400 text-xs"
  >
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="px-2.5 py-1 font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 active:border-t-gray-500 active:border-l-gray-500 active:border-b-white active:border-r-white"
        onclick={onBackToArchive}
        data-testid="back-to-archive-btn"
      >
        ⬅ Evidence Locker
      </button>
      <span class="font-bold text-[#0055EA]"
        >{caseData.codeName}: {caseData.title}</span
      >
      <span
        class="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300"
      >
        {caseData.difficulty}
      </span>
    </div>

    <div class="flex items-center gap-2">
      <span class="hidden sm:inline text-gray-700">
        Detective: <strong>{stats.callSign}</strong>
      </span>
      <button
        type="button"
        class="px-2 py-1 font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200"
        onclick={onOpenHandbook}
      >
        📖 Field Manual
      </button>
    </div>
  </div>

  <!-- Tab Switcher Khusus Mobile -->
  <div
    class="flex md:hidden border-b border-gray-400 bg-[#D4D0C8] px-2 pt-1 gap-1 text-xs"
  >
    <button
      type="button"
      class="px-3 py-1 font-bold border border-b-0 rounded-t {mobileTab ===
      'evidence'
        ? 'bg-white text-[#0055EA]'
        : 'bg-[#ECE9D8] text-gray-700'}"
      onclick={() => (mobileTab = "evidence")}
    >
      📄 Evidence Log ({evaluation.matchCount})
    </button>
    <button
      type="button"
      class="px-3 py-1 font-bold border border-b-0 rounded-t {mobileTab ===
      'mission'
        ? 'bg-white text-[#0055EA]'
        : 'bg-[#ECE9D8] text-gray-700'}"
      onclick={() => (mobileTab = "mission")}
    >
      🎯 Mission & Cracker
    </button>
  </div>

  <!-- Area Kerja Utama 2-Panel (60% Kiri Dokumen Bukti, 40% Kanan Misi & Input) -->
  <div class="flex-1 flex flex-col md:flex-row gap-2 p-2 overflow-hidden">
    <!-- PANEL KIRI (60%): Viewer Dokumen Bukti -->
    <div
      class="{mobileTab === 'evidence'
        ? 'flex'
        : 'hidden'} md:flex md:w-[60%] flex-col bg-white border-2 border-gray-500 border-b-white border-r-white overflow-hidden"
    >
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-[#0055EA] text-white text-xs font-bold"
      >
        <span>CONFIDENTIAL EVIDENCE — {caseData.fileName}</span>
        <span>Live Highlight</span>
      </div>

      <div
        class="flex-1 p-4 overflow-y-auto font-mono text-xs sm:text-sm leading-relaxed select-text bg-[#FAFAFA]"
      >
        <pre
          class="whitespace-pre-wrap break-words font-mono"
          data-testid="evidence-log-viewer">{@html evaluation.formattedHtml}</pre>
      </div>

      <div
        class="px-3 py-1 bg-[#ECE9D8] border-t border-gray-300 text-[11px] text-gray-700 flex justify-between"
      >
        <span>Sorotan kuning menandakan teks yang tertangkap pola RegEx.</span>
        <span>
          Status:
          {#if !evaluation.isValidRegex}
            <strong class="text-red-600">Syntax Error</strong>
          {:else if evaluation.hasFalseLeads}
            <strong class="text-amber-700">Ada False Lead</strong>
          {:else if evaluation.isSolved}
            <strong class="text-green-700">Target Cocok!</strong>
          {:else}
            <strong>Scanning...</strong>
          {/if}
        </span>
      </div>
    </div>

    <!-- PANEL KANAN (40%): Misi, Timer, Input Box, Tombol Aksi -->
    <div
      class="{mobileTab === 'mission'
        ? 'flex'
        : 'hidden'} md:flex md:w-[40%] flex-col gap-2 overflow-y-auto"
    >
      <!-- Kartu Briefing Misi -->
      <div class="bg-white border border-gray-400 p-3 flex flex-col gap-2">
        <div
          class="text-xs font-bold text-[#0055EA] uppercase border-b border-gray-200 pb-1"
        >
          Mission Status & Objectives
        </div>

        <p class="text-xs text-gray-800 leading-relaxed">{caseData.briefing}</p>

        <div
          class="bg-blue-50 border border-blue-200 p-2 text-xs text-blue-950"
        >
          <strong>Clue:</strong>
          {caseData.clueHintText}
        </div>

        <!-- Counter Target, Timer, dan Skor -->
        <div class="grid grid-cols-3 gap-1.5 text-center text-xs pt-1">
          <div class="bg-[#ECE9D8] border border-gray-400 p-1.5">
            <div class="text-[10px] text-gray-600">Clues Matched</div>
            <div
              class="font-bold {evaluation.isSolved
                ? 'text-green-700'
                : 'text-black'}"
              data-testid="match-counter"
            >
              {evaluation.matchCount} / {evaluation.expectedCount}
            </div>
          </div>
          <div class="bg-[#ECE9D8] border border-gray-400 p-1.5">
            <div class="text-[10px] text-gray-600">Timer</div>
            <div class="font-bold font-mono">{formatTimer(elapsedSeconds)}</div>
          </div>
          <div class="bg-[#ECE9D8] border border-gray-400 p-1.5">
            <div class="text-[10px] text-gray-600">Est. Score</div>
            <div class="font-bold text-green-700">{liveScore}</div>
          </div>
        </div>
      </div>

      <!-- Kartu Input RegEx Cracker -->
      <div
        class="bg-white border border-gray-400 p-3 flex flex-col gap-2.5 flex-1"
      >
        <label
          for="regex-pattern-input"
          class="text-xs font-bold text-gray-800"
        >
          Regex Pattern Cracker:
        </label>

        <div
          class="flex items-center bg-white border-2 {!evaluation.isValidRegex
            ? 'border-red-500'
            : 'border-[#0055EA]'} px-2 py-1.5 font-mono text-sm"
        >
          <span class="text-gray-400 mr-1">/</span>
          <input
            id="regex-pattern-input"
            bind:this={inputElement}
            bind:value={inputPattern}
            type="text"
            placeholder="Ketik pola regex, misal: EGG-\d&#123;4&#125;"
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
          <p class="text-[11px] text-red-600 font-medium">
            ⚠ {evaluation.errorMessage}
          </p>
        {/if}

        {#if feedbackBanner}
          <div
            class="p-2 text-xs border {feedbackBanner.type === 'error'
              ? 'bg-red-50 border-red-300 text-red-800'
              : feedbackBanner.type === 'warning'
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-blue-50 border-blue-300 text-blue-900'}"
          >
            {feedbackBanner.text}
          </div>
        {/if}

        <!-- Daftar Hint yang Sudah Dibuka -->
        {#if hintsUsed > 0}
          <div
            class="bg-yellow-50 border border-yellow-300 p-2 text-xs space-y-1"
          >
            <div class="font-bold text-yellow-900">
              💡 Detective Hints ({hintsUsed}/{caseData.hints.length}):
            </div>
            {#each caseData.hints.slice(0, hintsUsed) as hint, idx}
              <p class="text-yellow-950">{idx + 1}. {hint}</p>
            {/each}
          </div>
        {/if}

        <!-- Tombol Test Match & Hint -->
        <div class="flex flex-wrap gap-2 mt-auto pt-2">
          <button
            type="button"
            class="flex-1 py-2 px-3 text-xs font-bold text-white bg-[#388E3C] hover:bg-[#2E7D32] border-2 border-green-200 border-b-green-900 border-r-green-900 active:border-t-green-900 active:border-l-green-900"
            onclick={handleTestMatch}
            data-testid="test-match-btn"
          >
            ✓ TEST MATCH
          </button>

          <button
            type="button"
            class="py-2 px-3 text-xs font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 disabled:opacity-50"
            onclick={revealNextHint}
            disabled={hintsUsed >= caseData.hints.length}
            data-testid="hint-btn"
          >
            💡 HINT (-150)
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- BAR BAWAH: Tray Balok Helper Token -->
  {#if showCheatsheet}
    <div
      class="px-3 py-2 bg-[#D4D0C8] border-t border-gray-400 flex flex-wrap items-center gap-2 text-xs"
    >
      <span class="font-bold text-gray-800"
        >Detective's Tool Palette (Klik untuk sisipkan):</span
      >
      <div class="flex flex-wrap gap-1.5">
        {#each REGEX_HELPER_TOKENS as item}
          <button
            type="button"
            title={item.desc}
            class="px-2.5 py-1 font-mono text-xs font-bold bg-[#ECE9D8] hover:bg-blue-50 border-2 border-white border-b-gray-500 border-r-gray-500 active:border-t-gray-500 active:border-l-gray-500"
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
