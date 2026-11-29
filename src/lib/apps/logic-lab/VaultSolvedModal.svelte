<script lang="ts">
  import type { ExperimentDefinition } from "./logicEngine";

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
    callSign: string;
    hasNextExperiment: boolean;
    onSaveCallSign: (nextName: string) => void;
    onBackToLab: () => void;
    onNextExperiment: () => void;
  }

  let {
    isOpen,
    experiment,
    scoreBreakdown,
    elapsedSeconds,
    wireCount,
    callSign,
    hasNextExperiment,
    onSaveCallSign,
    onBackToLab,
    onNextExperiment,
  }: Props = $props();

  let draftCallSign = $state("");
  let displayedScore = $state(0);

  let engineerRank = $derived.by(() => {
    if (wireCount <= experiment.parWires && elapsedSeconds <= 35) {
      return {
        grade: "S",
        label: "CHIEF ARCHITECT",
        color: "bg-amber-400 text-black border-amber-700",
      };
    }
    if (wireCount <= experiment.parWires + 1 && elapsedSeconds <= 90) {
      return {
        grade: "A",
        label: "SENIOR ENGINEER",
        color: "bg-emerald-500 text-white border-emerald-800",
      };
    }
    return {
      grade: "B",
      label: "LAB TECHNICIAN",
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
    draftCallSign = callSign;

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

  function commitCallSign() {
    const cleaned = draftCallSign.trim().toUpperCase().slice(0, 14) || callSign;
    draftCallSign = cleaned;
    onSaveCallSign(cleaned);
  }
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
      class="relative w-full max-w-[480px] bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black modal-bounce-in"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
      >
        <span>⚡ Experiment Completed - Vault Cracked!</span>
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
        class="ribbon-unfold bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-b-2 border-amber-700 py-1 px-3 text-center shadow-xs"
      >
        <span
          class="font-mono font-black text-[11px] tracking-[0.2em] text-amber-950 uppercase"
        >
          ★ MISSION COMPLETED • VAULT UNLOCKED ★
        </span>
      </div>

      <div class="p-4 space-y-3">
        <!-- Visual Brankas Terbuka & Hantaman Stempel CIRCUIT VERIFIED -->
        <div
          class="relative flex items-center justify-between gap-2 bg-gradient-to-r from-white to-emerald-50 border-2 border-gray-400 p-3 overflow-hidden"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div
              class="w-12 h-12 shrink-0 rounded-full bg-emerald-100 border-2 border-emerald-600 flex items-center justify-center text-2xl shadow-inner"
            >
              🥚
            </div>
            <div class="min-w-0 space-y-0.5">
              <span
                class="inline-block px-1.5 py-0.2 text-[9.5px] font-black border {engineerRank.color}"
              >
                RANK {engineerRank.grade} • {engineerRank.label}
              </span>
              <div class="font-bold text-sm text-slate-900 truncate">
                {experiment.title}
              </div>
              <div class="text-[11px] text-emerald-700 font-mono">
                Time: {elapsedSeconds}s • Wires: {wireCount}/{experiment.parWires}
              </div>
            </div>
          </div>

          <!-- Stempel yang menghantam dari besar ke kecil -->
          <div
            class="stamp-slam shrink-0 px-2.5 py-1.5 border-4 border-emerald-700 text-emerald-800 font-mono font-black text-xs tracking-wider bg-white/95 shadow-md"
          >
            CIRCUIT VERIFIED
          </div>
        </div>

        <!-- Rincian Skor Arcade dengan Rolling Counter -->
        <div
          class="bg-white border border-gray-400 p-3 text-xs space-y-1 font-mono"
        >
          <div class="flex justify-between text-gray-700">
            <span>Base Points:</span>
            <span>{scoreBreakdown.basePoints.toLocaleString()} pts</span>
          </div>
          <div class="flex justify-between text-emerald-700">
            <span>Wire Efficiency Bonus:</span>
            <span>+{scoreBreakdown.wireBonus.toLocaleString()} pts</span>
          </div>
          <div class="flex justify-between text-blue-700">
            <span>Time Bonus:</span>
            <span>+{scoreBreakdown.timeBonus.toLocaleString()} pts</span>
          </div>
          <div
            class="border-t-2 border-dashed border-gray-300 pt-1.5 mt-1 flex items-center justify-between font-bold text-sm text-black"
          >
            <span>TOTAL SCORE:</span>
            <span
              class="text-lg font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-300"
            >
              +{displayedScore.toLocaleString()} pts
            </span>
          </div>
        </div>

        <!-- Input Inisial Teknisi Arcade -->
        <div
          class="flex items-center justify-between gap-2 bg-[#D4D0C8] border border-gray-400 px-3 py-2 text-xs"
        >
          <label for="logic-arcade-initials" class="font-bold text-gray-800">
            Arcade Initials:
          </label>
          <div class="flex items-center gap-1.5">
            <input
              id="logic-arcade-initials"
              type="text"
              maxlength="14"
              bind:value={draftCallSign}
              onblur={commitCallSign}
              onkeydown={(e) => {
                if (e.key === "Enter") commitCallSign();
              }}
              class="w-36 px-2 py-0.5 bg-white border border-[#7F9DB9] font-mono font-bold uppercase text-center"
            />
            <button
              type="button"
              onclick={commitCallSign}
              class="px-2 py-0.5 bg-[#ECE9D8] hover:bg-blue-50 border border-gray-500 font-bold text-[11px] cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>

        <!-- Tombol Navigasi Bawah -->
        <div class="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onclick={() => {
              commitCallSign();
              onBackToLab();
            }}
            class="px-3 py-1.5 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer"
          >
            📁 Back to Lab
          </button>

          <button
            type="button"
            onclick={() => {
              commitCallSign();
              onNextExperiment();
            }}
            class="flex-1 py-1.5 px-4 text-xs font-black text-white bg-[#388E3C] hover:bg-[#2E7D32] border-2 border-green-200 border-b-green-950 border-r-green-950 shadow-md cursor-pointer animate-pulse hover:animate-none"
          >
            {hasNextExperiment
              ? "⚡ NEXT EXPERIMENT →"
              : "🏆 SELESAI & KEMBALI KE ARCHIVE"}
          </button>
        </div>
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
