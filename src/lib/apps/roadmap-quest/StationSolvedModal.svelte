<script lang="ts">
  import { playStampSlamSound } from "./retroSound";
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import type { StationNode } from "./roadmapEngine";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    isOpen: boolean;
    station: StationNode;
    stars: 1 | 2 | 3;
    xpEarned: number;
    arcadeScore: number;
    rank: "S" | "A" | "B";
    hasNextStation: boolean;
    onNextStation: () => void;
    onBackToArchive: () => void;
    onClose: () => void;
  }

  let {
    isOpen,
    station,
    stars,
    xpEarned,
    arcadeScore,
    rank,
    hasNextStation,
    onNextStation,
    onBackToArchive,
    onClose,
  }: Props = $props();

  let displayedScore = $state<number>(0);
  let displayedXp = $state<number>(0);

  let isFinalBoss = $derived(station.isBoss && station.order >= 10);
  let isMidBoss = $derived(station.isBoss && station.order < 10);

  const CONFETTI_PIECES = [
    { left: "8%", delay: "0s", color: "#F59E0B", shape: "ribbon" },
    { left: "18%", delay: "0.12s", color: "#10B981", shape: "square" },
    { left: "28%", delay: "0.05s", color: "#3B82F6", shape: "ribbon" },
    { left: "38%", delay: "0.2s", color: "#EF4444", shape: "square" },
    { left: "50%", delay: "0.08s", color: "#FACC15", shape: "ribbon" },
    { left: "62%", delay: "0.16s", color: "#8B5CF6", shape: "square" },
    { left: "72%", delay: "0.04s", color: "#EC4899", shape: "ribbon" },
    { left: "82%", delay: "0.18s", color: "#22C55E", shape: "square" },
    { left: "91%", delay: "0.1s", color: "#F97316", shape: "ribbon" },
  ];

  $effect(() => {
    if (!isOpen) {
      displayedScore = 0;
      displayedXp = 0;
      return;
    }

    const stampTimer = setTimeout(() => {
      playStampSlamSound();
    }, 160);

    const steps = 24;
    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / steps);
      displayedScore = Math.round(arcadeScore * ratio);
      displayedXp = Math.round(xpEarned * ratio);
      if (step >= steps) {
        clearInterval(interval);
      }
    }, 25);

    return () => {
      clearTimeout(stampTimer);
      clearInterval(interval);
    };
  });
</script>

{#if isOpen}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-hidden"
    data-testid="station-solved-modal"
  >
    <!-- Pita & Konfeti Warna-Warni Bertebaran -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      {#each CONFETTI_PIECES as piece}
        <span
          class="confetti-drop absolute -top-4"
          style="left: {piece.left}; animation-delay: {piece.delay}; background-color: {piece.color}; width: {piece.shape ===
          'ribbon'
            ? '7px'
            : '9px'}; height: {piece.shape === 'ribbon' ? '18px' : '9px'};"
        ></span>
      {/each}
    </div>

    <div
      class="relative z-10 w-full max-w-[440px] max-h-[90vh] overflow-y-auto bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
      >
        <span>
          <span class="inline-flex items-center gap-1">
            {#if isFinalBoss}
              <XpIcon name="egg-fried" size={10} /> {localeStore.t.roadmapQuest.stationSolved.finalBossCleared}
            {:else if isMidBoss}
              <XpIcon name="shield-exclamation" size={10} /> {localeStore.t.roadmapQuest.stationSolved.midBossDefeated}
            {:else}
              <XpIcon name="star-fill" size={10} /> {localeStore.t.roadmapQuest.stationSolved.stationMastered}
            {/if}
          </span>
        </span>
        <button
          type="button"
          onclick={onClose}
          class="w-5 h-5 bg-red-600 hover:bg-red-500 border border-white text-white font-bold flex items-center justify-center cursor-pointer"
        >
          ×
        </button>
      </div>

      <!-- Pita Banner Kemenangan (Ribbon) -->
      <div
        class="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-b-2 border-amber-700 py-1 text-center font-black text-[11px] tracking-[0.2em] text-amber-950 uppercase shadow-2xs"
      >
        <XpIcon name="award" size={10} />
        {isFinalBoss
          ? localeStore.t.roadmapQuest.stationSolved.bannerFinalBoss
          : isMidBoss
            ? localeStore.t.roadmapQuest.stationSolved.bannerMidBoss
            : localeStore.t.roadmapQuest.stationSolved.bannerCompleted}
        <XpIcon name="award" size={10} />
      </div>

      <div class="p-4 space-y-3 text-center relative">
        <!-- Stempel Karet Beranimasi Bantingan -->
        <div class="flex justify-center pt-1">
          <div
            class="stamp-slam inline-block px-3.5 py-1 border-4 font-black text-sm tracking-widest uppercase {isFinalBoss
              ? 'border-red-700 text-red-700 bg-red-50/90'
              : isMidBoss
                ? 'border-amber-700 text-amber-800 bg-amber-50/90'
                : 'border-emerald-700 text-emerald-700 bg-emerald-50/90'}"
          >
            {#if isFinalBoss}
              <XpIcon name="egg-fill" class="w-3.5 h-3.5" /> {localeStore.t.roadmapQuest.stationSolved.stampFinalBoss}
            {:else if isMidBoss}
              <XpIcon name="shield-exclamation" class="w-3.5 h-3.5" /> {localeStore.t.roadmapQuest.stationSolved.stampMidBoss}
            {:else}
              <XpIcon name="check-lg" class="w-3.5 h-3.5" /> {localeStore.t.roadmapQuest.stationSolved.stampMastered}
            {/if}
          </div>
        </div>

        <div>
          <div class="text-[10px] font-bold uppercase text-[#0055EA]">
            {station.codeLabel}
          </div>
          <h3 class="text-base font-bold text-slate-900">{station.title}</h3>
          <p class="text-xs text-gray-600 mt-0.5">
            {isFinalBoss
              ? localeStore.t.roadmapQuest.stationSolved.descFinalBoss
              : isMidBoss
                ? localeStore.t.roadmapQuest.stationSolved.descMidBoss
                : localeStore.t.roadmapQuest.stationSolved.descMastered}
          </p>
        </div>

        <!-- Kotak Rincian Bintang, Rank & Rolling Score -->
        <div
          class="p-3 bg-white border-2 border-gray-400 border-t-gray-600 border-l-gray-600 space-y-1.5"
        >
          <div class="flex items-center justify-between px-2">
            <span class="text-2xl text-amber-500 tracking-widest">
              {#each Array(stars) as _}<XpIcon name="star-fill" class="w-5 h-5" />{/each}{#each Array(3 - stars) as _}<XpIcon name="star" class="w-5 h-5" />{/each}
            </span>
            <span
              class="px-2.5 py-0.5 font-black text-xs border-2 {rank === 'S'
                ? 'bg-amber-100 border-amber-600 text-amber-900'
                : rank === 'A'
                  ? 'bg-emerald-100 border-emerald-600 text-emerald-900'
                  : 'bg-blue-100 border-blue-600 text-blue-900'}"
            >
              {localeStore.t.roadmapQuest.stationSolved.rankLabel(rank)}
            </span>
          </div>

          <div
            class="border-t border-gray-200 pt-1.5 flex justify-between text-xs px-2"
          >
            <span class="text-gray-600">{localeStore.t.roadmapQuest.stationSolved.arcadeScore}</span>
            <strong class="font-mono text-sm text-emerald-700">
              +{displayedScore.toLocaleString()} pts
            </strong>
          </div>
          <div class="flex justify-between text-xs px-2">
            <span class="text-gray-600">{localeStore.t.roadmapQuest.stationSolved.devXp}</span>
            <strong class="font-mono text-sm text-[#1E3A8A]">
              +{displayedXp.toLocaleString()} XP
            </strong>
          </div>
        </div>

        <!-- Tombol Navigasi -->
        <div class="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-2 pt-1">
          <button
            type="button"
            onclick={onBackToArchive}
            class="w-full sm:w-auto px-3 py-1.5 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-500 border-r-gray-500 cursor-pointer flex items-center justify-center gap-1"
          >
            <XpIcon name="folder-fill" class="w-3 h-3" /> {localeStore.t.roadmapQuest.backToArchive}
          </button>

          <button
            type="button"
            onclick={onClose}
            class="w-full sm:w-auto px-3 py-1.5 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-500 border-r-gray-500 cursor-pointer flex items-center justify-center gap-1"
          >
            <XpIcon name="map" class="w-3 h-3" /> {localeStore.t.roadmapQuest.viewMap}
          </button>

          {#if hasNextStation}
            <button
              type="button"
              data-testid="next-station-btn"
              onclick={onNextStation}
              class="w-full sm:w-auto px-4 py-1.5 text-xs font-bold bg-[#2E7D32] hover:bg-[#256628] text-white border-2 border-green-200 border-b-green-950 border-r-green-950 cursor-pointer flex items-center justify-center gap-1"
            >
              {localeStore.t.roadmapQuest.nextStation(station.order + 1)} <XpIcon name="arrow-right" class="w-3 h-3" />
            </button>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  @keyframes stampSlam {
    0% {
      opacity: 0;
      transform: scale(2.4) rotate(-18deg);
    }
    65% {
      opacity: 1;
      transform: scale(0.92) rotate(-4deg);
    }
    100% {
      opacity: 1;
      transform: scale(1) rotate(-5deg);
    }
  }

  @keyframes confettiFall {
    0% {
      transform: translateY(-20px) rotate(0deg);
      opacity: 1;
    }
    100% {
      transform: translateY(420px) rotate(540deg);
      opacity: 0;
    }
  }

  .stamp-slam {
    animation: stampSlam 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }

  .confetti-drop {
    animation: confettiFall 2.2s ease-in infinite;
  }
</style>
