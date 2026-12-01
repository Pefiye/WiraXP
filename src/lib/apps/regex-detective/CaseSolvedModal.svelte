<script lang="ts">
  import XpIcon from "../../components/os/XpIcon.svelte";
  import type { CaseData } from "./regexEngine";
  import { playVictorySound } from "./retroSound";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    isOpen: boolean;
    caseData: CaseData;
    score: number;
    elapsedSeconds: number;
    hintsUsed: number;
    streak: number;
    callSign: string;
    hasNextCase: boolean;
    onSaveCallSign: (newCallSign: string) => void;
    onBackToArchive: () => void;
    onNextCase: () => void;
  }

  let {
    isOpen,
    caseData,
    score,
    elapsedSeconds,
    hintsUsed,
    streak,
    callSign,
    hasNextCase,
    onSaveCallSign,
    onBackToArchive,
    onNextCase,
  }: Props = $props();

  let draftCallSign = $state("");
  let displayedScore = $state(0);
  let localizedCase = $derived(localeStore.t.regexDetective.cases[caseData.id]);

  let detectiveRank = $derived.by(() => {
    if (hintsUsed === 0 && elapsedSeconds <= 45) {
      return {
        grade: "S",
        label: localeStore.t.regexDetective.caseSolved.masterSleuth,
        color: "bg-amber-400 text-black border-amber-700",
      };
    }
    if (hintsUsed <= 1 && elapsedSeconds <= 120) {
      return {
        grade: "A",
        label: localeStore.t.regexDetective.caseSolved.seniorDetective,
        color: "bg-emerald-500 text-white border-emerald-800",
      };
    }
    return {
      grade: "B",
      label: localeStore.t.regexDetective.caseSolved.fieldAgent,
      color: "bg-blue-600 text-white border-blue-900",
    };
  });

  const confettiPieces = Array.from({ length: 24 }, (_, idx) => ({
    id: idx,
    left: `${(idx * 17) % 100}%`,
    delay: `${(idx % 6) * 0.12}s`,
    duration: `${1.6 + (idx % 5) * 0.25}s`,
    color: ["#FFD700", "#00FF66", "#FF3B30", "#007AFF", "#FF9500"][idx % 5],
  }));

  $effect(() => {
    draftCallSign = callSign;
  });

  // Jalankan suara fanfare & animasi angka skor naik setiap kali modal terbuka
  $effect(() => {
    if (!isOpen) {
      displayedScore = 0;
      return;
    }

    playVictorySound();

    const startTime = performance.now();
    const duration = 650;
    let rafId = 0;

    function tick(now: number) {
      const progress = Math.min(1, (now - startTime) / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      displayedScore = Math.round(eased * score);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  });

  function commitCallSign() {
    const cleaned = draftCallSign.trim().toUpperCase() || callSign;
    onSaveCallSign(cleaned);
  }
</script>

{#if isOpen}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-2 @sm:p-4 overflow-hidden"
    data-testid="case-solved-modal"
  >
    <!-- Partikel Konfeti Retro -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      {#each confettiPieces as piece (piece.id)}
        <span
          class="confetti-piece absolute -top-3 w-2.5 h-2.5 border border-black/20"
          style="left: {piece.left}; background-color: {piece.color}; animation-delay: {piece.delay}; animation-duration: {piece.duration};"
        ></span>
      {/each}
    </div>

    <div
      class="relative w-full max-w-[490px] max-h-full flex flex-col bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black modal-entrance overflow-hidden"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between gap-2 px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold shrink-0"
      >
        <span class="truncate"><XpIcon name="trophy" class="inline w-3 h-3" /> {localeStore.t.regexDetective.caseSolved.title}</span>
        <button
          type="button"
          class="w-5 h-5 shrink-0 flex items-center justify-center bg-red-600 hover:bg-red-500 border border-white text-white font-bold leading-none"
          onclick={() => {
            commitCallSign();
            onBackToArchive();
          }}
        >
          ×
        </button>
      </div>

      <div class="p-3 @sm:p-4 space-y-2.5 @sm:space-y-3 overflow-y-auto flex-1 min-h-0">
        <!-- Banner Stempel CASE CRACKED + Rank Badge -->
        <div
          class="relative flex flex-col @sm:flex-row items-start @sm:items-center justify-between gap-2 bg-gradient-to-r from-white to-amber-50 border-2 border-gray-400 p-2.5 @sm:p-3 overflow-hidden"
        >
          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span
                class="px-1.5 py-0.5 text-[10px] font-black border {detectiveRank.color}"
              >
                {localeStore.t.regexDetective.caseSolved.rankPrefix} {detectiveRank.grade} • {detectiveRank.label}
              </span>
              {#if streak > 1}
                <span
                  class="px-1.5 py-0.5 text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-400"
                >
                  <XpIcon name="fire" class="inline w-3 h-3" />
                  {localeStore.t.regexDetective.caseSolved.streakBadge(streak)}
                </span>
              {/if}
            </div>
            <p class="text-xs font-bold text-gray-600">{caseData.codeName}</p>
            <h3 class="text-sm @sm:text-base font-bold text-black">{localizedCase ? localizedCase.title : caseData.title}</h3>
            <p class="text-xs text-green-700 font-semibold">
              {localeStore.t.regexDetective.caseSolved.allEvidenceClean}
            </p>
          </div>

          <div
            class="stamp-slam shrink-0 self-end @sm:self-center border-4 border-red-600 bg-white/90 text-red-600 font-black text-xs @sm:text-sm px-2 @sm:px-2.5 py-1 @sm:py-1.5 tracking-wider uppercase shadow-md"
          >
            {localeStore.t.regexDetective.caseSolved.caseCracked}
          </div>
        </div>

        <!-- Rincian Skor Arcade dengan Rolling Counter -->
        <div class="bg-white border border-gray-400 p-3 text-xs space-y-1.5">
          <div class="flex justify-between">
            <span>{localeStore.t.regexDetective.caseSolved.basePoints}</span>
            <span class="font-mono font-bold">{caseData.basePoints} pts</span>
          </div>
          <div class="flex justify-between text-gray-700">
            <span>{localeStore.t.regexDetective.caseSolved.timePenalty(elapsedSeconds, elapsedSeconds * 2)}</span>
            <span class="font-mono">-{elapsedSeconds * 2} pts</span>
          </div>
          <div class="flex justify-between text-gray-700">
            <span>{localeStore.t.regexDetective.caseSolved.hintPenalty(hintsUsed, hintsUsed * 150)}</span>
            <span class="font-mono">-{hintsUsed * 150} pts</span>
          </div>
          <div
            class="border-t-2 border-dashed border-gray-300 pt-2 flex items-center justify-between"
          >
            <span class="font-bold text-gray-900">{localeStore.t.regexDetective.caseSolved.totalScore}</span>
            <span
              class="font-mono text-lg font-black text-green-700 bg-green-50 px-2 py-0.5 border border-green-300"
            >
              +{displayedScore.toLocaleString()} pts
            </span>
          </div>
        </div>

        <!-- Input Call-Sign Arcade -->
        <div class="space-y-1 text-xs">
          <label
            for="detective-callsign-input"
            class="font-bold text-gray-800 block"
          >
            {localeStore.t.regexDetective.caseSolved.callSignLabel}
          </label>
          <input
            id="detective-callsign-input"
            type="text"
            maxlength="16"
            bind:value={draftCallSign}
            onchange={commitCallSign}
            class="w-full px-2.5 py-1.5 bg-white border-2 border-gray-500 border-b-white border-r-white font-mono font-bold uppercase focus:outline-none"
          />
        </div>

        <!-- Tombol Navigasi -->
        <div class="flex flex-wrap items-center justify-between pt-2 gap-2">
          <button
            type="button"
            class="px-3 py-2 text-xs font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200 cursor-pointer"
            onclick={() => {
              commitCallSign();
              onBackToArchive();
            }}
          >
            <XpIcon name="folder" class="inline w-3 h-3" /> {localeStore.t.regexDetective.caseSolved.backToArchives}
          </button>

          {#if hasNextCase}
            <button
              type="button"
              class="flex-1 min-w-[140px] py-2 px-4 text-xs font-black text-white bg-[#388E3C] hover:bg-[#2E7D32] border-2 border-green-200 border-b-green-950 border-r-green-950 shadow-md cursor-pointer animate-pulse hover:animate-none"
              onclick={() => {
                commitCallSign();
                onNextCase();
              }}
              data-testid="next-case-btn"
            >
              <XpIcon name="rocket-takeoff" class="inline w-3 h-3" /> {localeStore.t.regexDetective.caseSolved.nextCase(caseData.id + 1)} →
            </button>
          {:else}
            <button
              type="button"
              class="flex-1 min-w-[140px] py-2 px-4 text-xs font-black text-white bg-[#0055EA] hover:bg-[#0044BD] border-2 border-blue-200 border-b-blue-950 border-r-blue-950 shadow-md cursor-pointer"
              onclick={() => {
                commitCallSign();
                onBackToArchive();
              }}
            >
              <XpIcon name="crown" class="inline w-3 h-3" /> {localeStore.t.regexDetective.caseSolved.allCasesCompleted}
            </button>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  @keyframes modalBounceIn {
    0% {
      transform: scale(0.88) translateY(12px);
      opacity: 0;
    }
    70% {
      transform: scale(1.02) translateY(-2px);
      opacity: 1;
    }
    100% {
      transform: scale(1) translateY(0);
      opacity: 1;
    }
  }

  @keyframes stampSlam {
    0% {
      transform: scale(3.2) rotate(-25deg);
      opacity: 0;
    }
    65% {
      transform: scale(0.92) rotate(-4deg);
      opacity: 1;
    }
    85% {
      transform: scale(1.05) rotate(-7deg);
    }
    100% {
      transform: scale(1) rotate(-6deg);
      opacity: 1;
    }
  }

  @keyframes confettiFall {
    0% {
      transform: translateY(0) rotate(0deg);
      opacity: 1;
    }
    100% {
      transform: translateY(520px) rotate(540deg);
      opacity: 0;
    }
  }

  .modal-entrance {
    animation: modalBounceIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  .stamp-slam {
    animation: stampSlam 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
  }

  .confetti-piece {
    animation-name: confettiFall;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }
</style>
