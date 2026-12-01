<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import type { ExperimentDefinition } from "./logicEngine";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    isOpen: boolean;
    experiment: ExperimentDefinition;
    scoreBreakdown: {
      basePoints: number;
      wireBonus: number;
      timeBonus: number;
      totalScore: number;
    };
    elapsedSeconds: number;
    wireCount: number;
    hasNextExperiment: boolean;
    onBackToLab: () => void;
    onNextExperiment: () => void;
  }

  let {
    isOpen,
    experiment,
    scoreBreakdown,
    elapsedSeconds,
    wireCount,
    hasNextExperiment,
    onBackToLab,
    onNextExperiment,
  }: Props = $props();

  let displayedScore = $state(0);

  let engineerRank = $derived.by(() => {
    if (wireCount <= experiment.parWires && elapsedSeconds <= 35) {
      return {
        grade: "S",
        label: localeStore.t.logicLab.vaultSolved.chiefArchitect,
        color: "bg-amber-400 text-black border-amber-700",
      };
    }
    if (wireCount <= experiment.parWires + 1 && elapsedSeconds <= 90) {
      return {
        grade: "A",
        label: localeStore.t.logicLab.vaultSolved.seniorEngineer,
        color: "bg-emerald-500 text-white border-emerald-800",
      };
    }
    return {
      grade: "B",
      label: localeStore.t.logicLab.vaultSolved.labTechnician,
      color: "bg-blue-600 text-white border-blue-900",
    };
  });

  const confettiPieces = Array.from({ length: 24 }, (_, idx) => ({
    id: idx,
    left: `${(idx * 17) % 100}%`,
    delay: `${(idx % 6) * 0.1}s`,
    duration: `${1.6 + (idx % 5) * 0.25}s`,
    color: ["#FFD700", "#00FF66", "#FF3B30", "#007AFF", "#FF9500"][idx % 5],
  }));

  $effect(() => {
    if (!isOpen) {
      displayedScore = 0;
      return;
    }

    const startTime = performance.now();
    const duration = 650;
    let rafId = 0;

    function tick(now: number) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      displayedScore = Math.round(eased * scoreBreakdown.totalScore);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  });
</script>

{#if isOpen}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-hidden"
    data-testid="vault-solved-modal"
  >
    <!-- Partikel Konfeti Perayaan -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      {#each confettiPieces as piece (piece.id)}
        <span
          class="confetti-piece absolute -top-3 w-2.5 h-2.5 border border-black/20"
          style="left: {piece.left}; background-color: {piece.color}; animation-delay: {piece.delay}; animation-duration: {piece.duration};"
        ></span>
      {/each}
    </div>

    <div
      class="relative w-full max-w-[480px] max-h-[92%] flex flex-col bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black modal-bounce-in"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold shrink-0"
      >
        <span><XpIcon name="lightning" class="inline w-3 h-3" /> {localeStore.t.logicLab.vaultSolved.title}</span>
        <button
          type="button"
          onclick={onBackToLab}
          class="w-5 h-5 bg-red-600 hover:bg-red-500 border border-white text-white font-bold leading-none flex items-center justify-center cursor-pointer"
          aria-label="Close Dialog"
        >
          ×
        </button>
      </div>

      <!-- Pita Perayaan (Celebration Ribbon) -->
      <div
        class="ribbon-unfold bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-b-2 border-amber-700 py-1 px-3 text-center shadow-xs shrink-0"
      >
        <span
          class="font-mono font-black text-[11px] tracking-[0.2em] text-amber-950 uppercase"
        >
          <XpIcon name="star-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.vaultSolved.ribbon} <XpIcon name="star-fill" class="inline w-3 h-3" />
        </span>
      </div>

      <div class="p-2.5 sm:p-4 space-y-2.5 sm:space-y-4 overflow-y-auto flex-1 min-h-0">
        <!-- Visual Brankas Terbuka & Hantaman Stempel CIRCUIT VERIFIED -->
        <div
          class="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-gradient-to-r from-white to-emerald-50 border-2 border-gray-400 p-2.5 sm:p-3 overflow-hidden"
        >
          <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div
              class="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-full bg-emerald-100 border-2 border-emerald-600 flex items-center justify-center shadow-inner"
            >
              <XpIcon name="egg" class="inline w-5 h-5 sm:w-6 sm:h-6 text-emerald-700" />
            </div>
            <div class="min-w-0 flex-1 space-y-0.5">
              <span
                class="inline-block px-1.5 py-0.2 text-[9px] sm:text-[9.5px] font-black border {engineerRank.color}"
              >
                {localeStore.t.logicLab.vaultSolved.rankPrefix} {engineerRank.grade} • {engineerRank.label}
              </span>
              <div class="font-bold text-xs sm:text-sm text-slate-900 leading-snug break-words">
                {localeStore.t.logicLab.experiments[experiment.id]?.title ?? experiment.title}
              </div>
              <div class="text-[10.5px] sm:text-[11px] text-emerald-700 font-mono">
                {localeStore.t.logicLab.vaultSolved.timeWires(elapsedSeconds, wireCount, experiment.parWires)}
              </div>
            </div>
          </div>

          <div
            class="stamp-slam self-end sm:self-center shrink-0 px-2 py-1 sm:px-2.5 sm:py-1.5 border-3 sm:border-4 border-emerald-700 text-emerald-800 font-mono font-black text-[10px] sm:text-xs tracking-wider bg-white/95 shadow-md"
          >
            {localeStore.t.logicLab.vaultSolved.circuitVerified}
          </div>
        </div>

        <!-- Rincian Skor Arcade dengan Rolling Counter -->
        <div
          class="bg-white border border-gray-400 p-2.5 sm:p-3 text-[11px] sm:text-xs space-y-1 font-mono"
        >
          <div class="flex justify-between gap-2 text-gray-700">
            <span>{localeStore.t.logicLab.vaultSolved.basePoints}</span>
            <span class="shrink-0">{scoreBreakdown.basePoints.toLocaleString()} pts</span>
          </div>
          <div class="flex justify-between gap-2 text-emerald-700">
            <span>{localeStore.t.logicLab.vaultSolved.wireBonus}</span>
            <span class="shrink-0">+{scoreBreakdown.wireBonus.toLocaleString()} pts</span>
          </div>
          <div class="flex justify-between gap-2 text-blue-700">
            <span>{localeStore.t.logicLab.vaultSolved.timeBonus}</span>
            <span class="shrink-0">+{scoreBreakdown.timeBonus.toLocaleString()} pts</span>
          </div>
          <div
            class="border-t-2 border-dashed border-gray-300 pt-1.5 mt-1 flex items-center justify-between gap-2 font-bold text-xs sm:text-sm text-black"
          >
            <span>{localeStore.t.logicLab.vaultSolved.totalScore}</span>
            <span
              class="text-base sm:text-lg font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-300 shrink-0"
            >
              +{displayedScore.toLocaleString()} pts
            </span>
          </div>
        </div>
      </div>

      <!-- Tombol Navigasi Bawah (Pinned Footer so never clipped on mobile) -->
      <div
        class="shrink-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-2.5 py-2 sm:px-4 sm:py-2.5 bg-[#ECE9D8] border-t border-gray-400"
      >
        <button
          type="button"
          onclick={onBackToLab}
          class="px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer shrink-0"
        >
          <XpIcon name="folder" class="inline w-3 h-3" /> {localeStore.t.logicLab.vaultSolved.backToLab}
        </button>

        <button
          type="button"
          onclick={onNextExperiment}
          class="flex-1 py-1.5 px-3 sm:py-2 sm:px-4 text-xs font-black text-white bg-[#388E3C] hover:bg-[#2E7D32] border-2 border-green-200 border-b-green-950 border-r-green-950 shadow-md cursor-pointer animate-pulse hover:animate-none text-center"
        >
          {#if hasNextExperiment}
            <XpIcon name="lightning" class="inline w-3 h-3" /> {localeStore.t.logicLab.vaultSolved.nextExperiment}
          {:else}
            <XpIcon name="trophy" class="inline w-3 h-3" /> {localeStore.t.logicLab.vaultSolved.finishAndArchive}
          {/if}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  @keyframes modalBounceIn {
    0% {
      transform: scale(0.86) translateY(14px);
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

  @keyframes ribbonUnfold {
    0% {
      transform: scaleX(0.2);
      opacity: 0;
    }
    100% {
      transform: scaleX(1);
      opacity: 1;
    }
  }

  @keyframes stampSlam {
    0% {
      transform: scale(3.4) rotate(-26deg);
      opacity: 0;
    }
    65% {
      transform: scale(0.9) rotate(-4deg);
      opacity: 1;
    }
    85% {
      transform: scale(1.06) rotate(-7deg);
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

  .modal-bounce-in {
    animation: modalBounceIn 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  .ribbon-unfold {
    animation: ribbonUnfold 0.35s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
  }

  .stamp-slam {
    animation: stampSlam 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both;
  }

  .confetti-piece {
    animation-name: confettiFall;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }
</style>
