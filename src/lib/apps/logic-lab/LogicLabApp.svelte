<script lang="ts">
  import { submitArcadeScore } from "#lib/utils/scoreApi.ts";
  import XpIcon from "../../components/os/XpIcon.svelte";
  import { windowManager } from "../../stores/windowManager.svelte";
  import { wiraSave } from "../../stores/wiraSave.svelte";
  import { getPlayerName } from "$lib/utils/playerIdentity";
  import { localeStore } from "$lib/stores/locale.svelte";
  import BreadboardCanvas from "./BreadboardCanvas.svelte";
  import ComponentToolbox from "./ComponentToolbox.svelte";
  import ExperimentArchiveView from "./ExperimentArchiveView.svelte";
  import {
    DEFAULT_LOGIC_LAB_STATS,
    EXPERIMENTS,
    calculateArcadeScore,
    createCircuitNode,
    createSandboxStarterCircuit,
    evaluateCircuit,
    submitScoreToBackend,
    validateExperiment,
    type Bit,
    type CircuitNode,
    type ComponentType,
    type LogicLabStats,
    type WireConnection,
  } from "./logicEngine";
  import LogicHandbookModal from "./LogicHandbookModal.svelte";
  import {
    registerLogicMenuHandler,
    setLogicMenuArchiveMode,
  } from "./LogicLabMenuBar.svelte";
  import LogicToolbar from "./LogicToolbar.svelte";
  import MissionPanel from "./MissionPanel.svelte";
  import {
    playComponentDropSound,
    playResetWiresSound,
    playVaultCrackedSound,
  } from "./retroSound";
  import SmartTipsCarousel from "./SmartTipsCarousel.svelte";
  import VaultSolvedModal from "./VaultSolvedModal.svelte";

  let { windowId, appId }: { windowId: string; appId: string } = $props();

  const fallbackStats: LogicLabStats = {
    ...DEFAULT_LOGIC_LAB_STATS,
    callSign: getPlayerName(),
  };

  const savedStats = wiraSave.getPreference<LogicLabStats>(
    "logicLabStats",
    fallbackStats,
  );

  let stats = $state<LogicLabStats>({
    callSign: getPlayerName(),
    solvedExperiments: Array.isArray(savedStats?.solvedExperiments)
      ? [...savedStats.solvedExperiments]
      : [],
    bestScores: savedStats?.bestScores ? { ...savedStats.bestScores } : {},
    arcadeHistory: Array.isArray(savedStats?.arcadeHistory)
      ? [...savedStats.arcadeHistory]
      : [],
  });

  // Nama pemain selalu mengikuti identitas global WiraXP (Lock Screen / Settings)
  $effect(() => {
    const name = getPlayerName();
    if (stats.callSign !== name) stats.callSign = name;
  });

  let viewMode = $state<"archive" | "puzzle" | "sandbox">("archive");
  let activeExperimentId = $state<number>(1);
  let nodes = $state<CircuitNode[]>(
    structuredClone(EXPERIMENTS[0].initialNodes),
  );
  let wires = $state<WireConnection[]>(
    structuredClone(EXPERIMENTS[0].initialWires),
  );
  let isRunning = $state<boolean>(true);
  let elapsedSeconds = $state<number>(0);
  let selectedNodeId = $state<string | null>(null);
  let clipboardNode = $state<CircuitNode | null>(null);
  let isHandbookOpen = $state<boolean>(false);
  let showExitConfirm = $state<boolean>(false);
  const isMobileViewport =
    typeof window !== "undefined" && window.innerWidth < 768;
  let isToolboxCollapsed = $state<boolean>(isMobileViewport);
  let isMissionCollapsed = $state<boolean>(isMobileViewport);
  let isBoardFullscreen = $state<boolean>(false);
  let oscilloscopeHistory = $state<
    Array<{ clk: Bit; out: Bit; highCount: number }>
  >([]);

  let victoryState = $state<{
    isOpen: boolean;
    scoreBreakdown: {
      basePoints: number;
      wireBonus: number;
      timeBonus: number;
      totalScore: number;
    };
    elapsedSeconds: number;
    wireCount: number;
  }>({
    isOpen: false,
    scoreBreakdown: {
      basePoints: 1000,
      wireBonus: 0,
      timeBonus: 0,
      totalScore: 1000,
    },
    elapsedSeconds: 0,
    wireCount: 0,
  });

  let activeExperiment = $derived(
    EXPERIMENTS.find((e) => e.id === activeExperimentId) ?? EXPERIMENTS[0],
  );

  let hasNextExperiment = $derived(
    EXPERIMENTS.some((e) => e.id === activeExperimentId + 1),
  );

  let totalScore = $derived(
    Object.values(stats.bestScores).reduce((sum, val) => sum + val, 0),
  );

  let evaluation = $derived(evaluateCircuit(nodes, wires));

  let validation = $derived(validateExperiment(nodes, wires, activeExperiment));

  $effect(() => {
    setLogicMenuArchiveMode(windowId, viewMode === "archive");
  });

  function persistStats(next: LogicLabStats) {
    stats = next;
    wiraSave.setPreference("logicLabStats", next);
  }

  function loadExperiment(expId: number) {
    const found = EXPERIMENTS.find((e) => e.id === expId) ?? EXPERIMENTS[0];
    activeExperimentId = found.id;
    nodes = structuredClone(found.initialNodes);
    wires = structuredClone(found.initialWires);
    elapsedSeconds = 0;
    selectedNodeId = null;
    isRunning = true;
    victoryState.isOpen = false;
    viewMode = "puzzle";
  }

  function enterSandboxMode(useStarterPreset = true) {
    viewMode = "sandbox";
    selectedNodeId = null;
    victoryState.isOpen = false;
    isRunning = true;
    if (useStarterPreset) {
      const starter = createSandboxStarterCircuit();
      nodes = starter.nodes;
      wires = starter.wires;
    } else {
      nodes = [];
      wires = [];
    }
  }

  function handleSwitchViewMode(nextMode: "archive" | "puzzle" | "sandbox") {
    if (nextMode === "archive") {
      viewMode = "archive";
      victoryState.isOpen = false;
    } else if (nextMode === "puzzle") {
      loadExperiment(activeExperimentId);
    } else {
      enterSandboxMode(true);
    }
  }

  function handleToggleSwitch(nodeId: string) {
    nodes = nodes.map((n) => {
      if (n.id === nodeId && (n.type === "SWITCH" || n.type === "CLOCK")) {
        return { ...n, state: n.state === 1 ? 0 : 1 };
      }
      return n;
    });
  }

  function handleMoveNode(nodeId: string, x: number, y: number) {
    nodes = nodes.map((n) => (n.id === nodeId ? { ...n, x, y } : n));
  }

  function handleDeleteNode(nodeId: string) {
    const target = nodes.find((n) => n.id === nodeId);
    if (!target || target.locked) return;
    nodes = nodes.filter((n) => n.id !== nodeId);
    wires = wires.filter(
      (w) => w.fromNodeId !== nodeId && w.toNodeId !== nodeId,
    );
    if (selectedNodeId === nodeId) selectedNodeId = null;
  }

  function handleAddWire(
    fromNodeId: string,
    fromPinIndex: number,
    toNodeId: string,
    toPinIndex: number,
  ) {
    const filtered = wires.filter(
      (w) => !(w.toNodeId === toNodeId && w.toPinIndex === toPinIndex),
    );
    const newWire: WireConnection = {
      id: `wire-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromNodeId,
      fromPinIndex,
      toNodeId,
      toPinIndex,
    };
    wires = [...filtered, newWire];
  }

  function handleDeleteWire(wireId: string) {
    wires = wires.filter((w) => w.id !== wireId);
    playResetWiresSound();
  }

  function handleResetWires() {
    wires = [];
    playResetWiresSound();
  }

  function handleAddComponent(
    type: ComponentType,
    customX?: number,
    customY?: number,
  ) {
    const countOfType = nodes.filter((n) => n.type === type).length + 1;
    const spawnX = customX ?? 192 + ((nodes.length * 24) % 160);
    const spawnY = customY ?? 96 + ((nodes.length * 24) % 160);
    const newNode = createCircuitNode(type, spawnX, spawnY, countOfType);
    nodes = [...nodes, newNode];
    selectedNodeId = newNode.id;
    playComponentDropSound();
  }

  function clonePlainNode(node: CircuitNode): CircuitNode {
    return {
      id: node.id,
      type: node.type,
      label: node.label,
      subLabel: node.subLabel,
      x: node.x,
      y: node.y,
      inputCount: node.inputCount,
      outputCount: node.outputCount,
      state: node.state,
      locked: node.locked,
      role: node.role,
    };
  }

  function handleAppKeyDown(e: KeyboardEvent) {
    if (windowManager.activeWindowId !== windowId) return;
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    )
      return;

    const isCtrl = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    if (isCtrl && key === "c") {
      const target = nodes.find((n) => n.id === selectedNodeId);
      if (target && !target.locked) {
        e.preventDefault();
        clipboardNode = clonePlainNode(target);
      }
    } else if (isCtrl && key === "x") {
      const target = nodes.find((n) => n.id === selectedNodeId);
      if (target && !target.locked) {
        e.preventDefault();
        clipboardNode = clonePlainNode(target);
        handleDeleteNode(target.id);
      }
    } else if (isCtrl && key === "v") {
      if (clipboardNode) {
        e.preventDefault();
        const newId = `${clipboardNode.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const countOfType =
          nodes.filter((n) => n.type === clipboardNode!.type).length + 1;
        const newNode: CircuitNode = {
          ...clonePlainNode(clipboardNode),
          id: newId,
          label: clipboardNode.label.replace(/\s\d+$/, "") + ` ${countOfType}`,
          x: clipboardNode.x + 16,
          y: clipboardNode.y + 16,
          state:
            clipboardNode.type === "SWITCH" || clipboardNode.type === "CLOCK"
              ? clipboardNode.state
              : 0,
        };
        nodes = [...nodes, newNode];
        selectedNodeId = newId;
        playComponentDropSound();
      }
    } else if (isCtrl && key === "d") {
      e.preventDefault();
      const target = nodes.find((n) => n.id === selectedNodeId);
      if (target && !target.locked) {
        const newId = `${target.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const countOfType =
          nodes.filter((n) => n.type === target.type).length + 1;
        const newNode: CircuitNode = {
          ...clonePlainNode(target),
          id: newId,
          label: target.label.replace(/\s\d+$/, "") + ` ${countOfType}`,
          x: target.x + 16,
          y: target.y + 16,
          state:
            target.type === "SWITCH" || target.type === "CLOCK"
              ? target.state
              : 0,
        };
        nodes = [...nodes, newNode];
        selectedNodeId = newId;
        playComponentDropSound();
      }
    } else if (e.key === "Delete" || e.key === "Backspace") {
      if (selectedNodeId) handleDeleteNode(selectedNodeId);
    }
  }

  function handleVerifyLevel() {
    if (!validation.isSolved) return;

    const breakdown = calculateArcadeScore(
      activeExperiment.basePoints,
      elapsedSeconds,
      wires.length,
      activeExperiment.parWires,
    );

    const prevBest = stats.bestScores[activeExperiment.id] ?? 0;
    const nextBestScores = {
      ...stats.bestScores,
      [activeExperiment.id]: Math.max(prevBest, breakdown.totalScore),
    };

    const nextSolved = stats.solvedExperiments.includes(activeExperiment.id)
      ? stats.solvedExperiments
      : [...stats.solvedExperiments, activeExperiment.id];

    persistStats({
      ...stats,
      solvedExperiments: nextSolved,
      bestScores: nextBestScores,
      arcadeHistory: [
        {
          id: `run-${Date.now()}`,
          callSign: stats.callSign,
          experimentId: activeExperiment.id,
          score: breakdown.totalScore,
          elapsedSeconds,
          wireCount: wires.length,
          timestamp: Date.now(),
        },
        ...stats.arcadeHistory,
      ],
    });

    // PANGGIL API SKOR UNIVERSAL WIRAXP DI SINI
    // Kita jalankan secara asynchronous tanpa 'await' agar UI modal kemenangan langsung muncul tanpa delay loading
    submitArcadeScore({
      playerName: stats.callSign,
      appId: "logic-lab",
      caseId: activeExperiment.id.toString(),
      score: breakdown.totalScore,
      timeSeconds: elapsedSeconds,
      metrics: {
        wireCount: wires.length,
      },
    }).catch(() => {
      console.warn("Gagal menyinkronkan skor LogicLab ke backend.");
    });

    playVaultCrackedSound();
    victoryState = {
      isOpen: true,
      scoreBreakdown: breakdown,
      elapsedSeconds,
      wireCount: wires.length,
    };
  }

  function handleNextExperiment() {
    const nextId = activeExperimentId + 1;
    if (EXPERIMENTS.some((e) => e.id === nextId)) {
      loadExperiment(nextId);
    } else {
      victoryState.isOpen = false;
      viewMode = "archive";
    }
  }

  $effect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      if (viewMode === "puzzle" && !victoryState.isOpen) {
        elapsedSeconds += 1;
      }

      if (viewMode === "sandbox") {
        const hasClock = nodes.some((n) => n.type === "CLOCK");
        if (hasClock) {
          nodes = nodes.map((n) =>
            n.type === "CLOCK" ? { ...n, state: n.state === 1 ? 0 : 1 } : n,
          );
        }

        const firstClock = nodes.find((n) => n.type === "CLOCK");
        const firstBulb = nodes.find((n) => n.type === "BULB");
        const clkBit: Bit = firstClock
          ? (evaluation.nodeOutputs[firstClock.id] ?? 0)
          : 0;
        const outBit: Bit = firstBulb
          ? (evaluation.nodeOutputs[firstBulb.id] ?? 0)
          : 0;

        oscilloscopeHistory = [
          ...oscilloscopeHistory.slice(-30),
          { clk: clkBit, out: outBit, highCount: evaluation.highWireCount },
        ];
      }
    }, 1000);

    return () => clearInterval(interval);
  });

  $effect(() => {
    return registerLogicMenuHandler(windowId, (action) => {
      if (action === "open-archive") {
        viewMode = "archive";
      } else if (action === "open-sandbox") {
        enterSandboxMode(false);
      } else if (action === "reset-wires") {
        if (viewMode !== "archive") handleResetWires();
      } else if (action === "reset-experiment") {
        if (viewMode === "puzzle") loadExperiment(activeExperimentId);
        else if (viewMode === "sandbox") enterSandboxMode(true);
      } else if (action === "run-sim") {
        if (viewMode !== "archive") isRunning = true;
      } else if (action === "pause-sim") {
        if (viewMode !== "archive") isRunning = false;
      } else if (action === "open-handbook") {
        isHandbookOpen = true;
      } else if (action === "request-exit") {
        showExitConfirm = true;
      }
    });
  });
</script>

<svelte:window onkeydown={handleAppKeyDown} />

<div
  class="@container relative flex flex-col h-full bg-[#ECE9D8] text-black overflow-hidden"
  data-testid="logic-lab-app"
  data-app-id={appId}
>
  <!-- Toolbar Utama -->
  <LogicToolbar
    {viewMode}
    {isRunning}
    {totalScore}
    {elapsedSeconds}
    onStartSimulation={() => (isRunning = true)}
    onPauseSimulation={() => (isRunning = false)}
    onResetWires={handleResetWires}
    onClearCanvas={() => {
      nodes = [];
      wires = [];
    }}
    onSwitchViewMode={handleSwitchViewMode}
    onOpenHandbook={() => (isHandbookOpen = true)}
  />

  <!-- Area Konten Utama -->
  {#if viewMode === "archive"}
    <div class="flex-1 overflow-hidden min-h-0">
      <ExperimentArchiveView
        experiments={EXPERIMENTS}
        {stats}
        onSelectExperiment={loadExperiment}
        onLaunchSandbox={() => enterSandboxMode(true)}
        onOpenHandbook={() => (isHandbookOpen = true)}
      />
    </div>
  {:else}
    <div
      class="flex-1 flex flex-col @md:flex-row gap-2 @md:gap-2.5 p-2 @md:p-2.5 overflow-y-auto @md:overflow-hidden min-h-0"
    >
      <!-- Panel Kiri: Toolbox Komponen (Collapsible) -->
      {#if !isToolboxCollapsed}
        <div
          class="w-full @md:w-[190px] @xl:w-[210px] shrink-0 max-h-[175px] @md:max-h-none overflow-y-auto @md:overflow-hidden"
        >
          <ComponentToolbox
            mode={viewMode}
            onAddComponent={(type) => {
              handleAddComponent(type);
              if (window.innerWidth < 768) isToolboxCollapsed = true;
            }}
            onToggleCollapse={() => (isToolboxCollapsed = true)}
          />
        </div>
      {:else}
        <!-- Collapsed Toolbox (Slim XP Bar) -->
        <button
          type="button"
          onclick={() => (isToolboxCollapsed = false)}
          class="hidden @md:flex flex-col items-center py-2 px-1 bg-[#ECE9D8] border-2 border-white border-b-gray-600 border-r-gray-600 hover:bg-white/80 active:bg-[#D4D0C8] w-7 shrink-0 cursor-pointer shadow-2xs"
          title={localeStore.t.logicLab.toolbox.expandTitle}
        >
          <span class="text-[#0055EA] font-bold text-xs" aria-hidden="true"
            >»</span
          >
          <span
            class="writing-vertical-lr text-[#003399] font-bold text-[10px] tracking-wider mt-4"
          >
            {localeStore.t.logicLab.toolbox.collapsedLabel}
          </span>
        </button>
        <button
          type="button"
          onclick={() => (isToolboxCollapsed = false)}
          class="@md:hidden shrink-0 flex items-center justify-between px-2.5 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-[11px] font-bold cursor-pointer"
        >
          <span>{localeStore.t.logicLab.toolbox.mobileExpandLabel}</span>
          <span>{localeStore.t.logicLab.toolbox.expandBtn}</span>
        </button>
      {/if}

      <!-- Panel Tengah: Breadboard Canvas -->
      <div
        class={isBoardFullscreen
          ? "fixed inset-0 z-40 flex flex-col bg-[#ECE9D8] p-1"
          : "flex-1 flex flex-col min-w-0 min-h-[260px] @md:min-h-0 overflow-hidden"}
      >
        <div class="flex-1 min-h-0 overflow-hidden">
          <BreadboardCanvas
            {nodes}
            {wires}
            {evaluation}
            {isRunning}
            mode={viewMode}
            fileName={viewMode === "sandbox"
              ? "Untitled_Circuit.ckt"
              : activeExperiment.fileName}
            {selectedNodeId}
            {oscilloscopeHistory}
            onToggleSwitch={handleToggleSwitch}
            onMoveNode={handleMoveNode}
            onDeleteNode={handleDeleteNode}
            onAddWire={handleAddWire}
            onDeleteWire={handleDeleteWire}
            onDropNewComponent={(type, x, y) => handleAddComponent(type, x, y)}
            onSelectNode={(id) => (selectedNodeId = id)}
            {isBoardFullscreen}
            onToggleBoardFullscreen={() =>
              (isBoardFullscreen = !isBoardFullscreen)}
          />
        </div>

        {#if isBoardFullscreen}
          <div
            class="shrink-0 flex items-center justify-between gap-2 px-2 py-1.5 bg-[#ECE9D8] border-t-2 border-gray-400"
          >
            <button
              type="button"
              onclick={() => {
                isBoardFullscreen = false;
                isToolboxCollapsed = false;
              }}
              class="px-2.5 py-1 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-[11px] font-bold cursor-pointer"
            >
              {localeStore.t.logicLab.mission.addGatesBtn}
            </button>

            {#if viewMode === "puzzle"}
              <button
                type="button"
                disabled={!validation.isSolved}
                onclick={handleVerifyLevel}
                class="px-3 py-1 text-[11px] font-bold border-2 cursor-pointer {validation.isSolved
                  ? 'bg-[#388E3C] hover:bg-[#2E7D32] text-white border-green-200 border-b-green-950 border-r-green-950 animate-pulse'
                  : 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed'}"
              >
                {#if validation.isSolved}
                  <span class="inline-flex items-center gap-1"><XpIcon name="check" size={10} /> {localeStore.t.logicLab.mission.verifyShortBtn}</span>
                {:else}
                  {localeStore.t.logicLab.mission.vaultLockedBtn}
                {/if}
              </button>
            {/if}
          </div>
        {/if}
      </div>

      <!-- Panel Kanan: Mission Briefing (Hanya di Puzzle Mode, Collapsible) -->
      {#if viewMode === "puzzle"}
        {#if !isMissionCollapsed}
          <div
            class="w-full @md:w-[250px] @lg:w-[270px] shrink-0 max-h-[220px] @md:max-h-none overflow-y-auto @md:overflow-hidden"
          >
            <MissionPanel
              experiment={activeExperiment}
              {validation}
              wireCount={wires.length}
              onVerifyLevel={handleVerifyLevel}
              onToggleCollapse={() => (isMissionCollapsed = true)}
            />
          </div>
        {:else}
          <!-- Collapsed Mission Briefing (Slim XP Bar on Desktop) -->
          <button
            type="button"
            onclick={() => (isMissionCollapsed = false)}
            class="hidden @md:flex flex-col items-center py-2 px-1 bg-[#ECE9D8] border-2 border-white border-b-gray-600 border-r-gray-600 hover:bg-white/80 active:bg-[#D4D0C8] w-7 shrink-0 cursor-pointer shadow-2xs"
            title={localeStore.t.logicLab.mission.expandTitle}
          >
            <span class="text-[#0055EA] font-bold text-xs" aria-hidden="true"
              >«</span
            >
            <span
              class="writing-vertical-lr text-[#003399] font-bold text-[10px] tracking-wider mt-4"
            >
              {localeStore.t.logicLab.mission.collapsedLabel}
            </span>
          </button>

          <!-- Mobile Collapsed Mission Bar + Always-Visible Verify & Complete Button -->
          <div
            class="@md:hidden shrink-0 flex items-center gap-1.5 bg-[#ECE9D8] border border-gray-400 p-1"
          >
            <button
              type="button"
              onclick={() => (isMissionCollapsed = false)}
              class="flex-1 flex items-center justify-between px-2.5 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-[11px] font-bold cursor-pointer"
            >
              <span>{localeStore.t.logicLab.mission.mobileTitle}</span>
              <span>{localeStore.t.logicLab.mission.expandBtn}</span>
            </button>

            <button
              type="button"
              data-testid="mobile-verify-level-btn"
              disabled={!validation.isSolved}
              onclick={handleVerifyLevel}
              class="shrink-0 px-3 py-1.5 text-[11px] font-bold border-2 cursor-pointer {validation.isSolved
                ? 'bg-[#388E3C] hover:bg-[#2E7D32] text-white border-green-200 border-b-green-950 border-r-green-950 animate-pulse'
                : 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed'}"
            >
              {#if validation.isSolved}
                <span class="inline-flex items-center gap-1"><XpIcon name="check" size={10} /> {localeStore.t.logicLab.mission.verifyShortBtn}</span>
              {:else}
                {localeStore.t.logicLab.mission.vaultLockedBtn}
              {/if}
            </button>
          </div>
        {/if}
      {/if}
    </div>
  {/if}

  <!-- Bar Bawah: Smart Tips Carousel -->
  <SmartTipsCarousel nodeCount={nodes.length} wireCount={wires.length} />

  <!-- Modal Panduan Logic Gates 101 -->
  <LogicHandbookModal
    isOpen={isHandbookOpen}
    onClose={() => (isHandbookOpen = false)}
  />

  <!-- Modal Kemenangan Vault Cracked -->
  <VaultSolvedModal
    isOpen={victoryState.isOpen}
    experiment={activeExperiment}
    scoreBreakdown={victoryState.scoreBreakdown}
    elapsedSeconds={victoryState.elapsedSeconds}
    wireCount={victoryState.wireCount}
    {hasNextExperiment}
    onBackToLab={() => {
      victoryState.isOpen = false;
      viewMode = "archive";
    }}
    onNextExperiment={handleNextExperiment}
  />

  <!-- Dialog Konfirmasi Keluar ala Windows XP -->
  {#if showExitConfirm}
    <div
      class="absolute inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        class="w-full max-w-[360px] bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
      >
        <div
          class="flex items-center justify-between px-3 py-1 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
        >
          <span>{localeStore.t.logicLab.exitModal.title}</span>
          <button
            type="button"
            onclick={() => (showExitConfirm = false)}
            class="w-4 h-4 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer"
          >
            ×
          </button>
        </div>
        <div class="p-4 flex items-start gap-3 text-xs">
          <div class="text-2xl leading-none">
            <XpIcon name="exclamation-triangle" class="inline w-6 h-6" />
          </div>
          <p class="leading-relaxed">
            {localeStore.t.logicLab.exitModal.bodyPrefix}<strong>LogicLab.exe</strong>{localeStore.t.logicLab.exitModal.bodySuffix}
          </p>
        </div>
        <div class="flex justify-center gap-2 pb-3">
          <button
            type="button"
            onclick={() => windowManager.closeWindow(windowId)}
            class="px-4 py-1 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-[#0055EA] cursor-pointer"
          >
            {localeStore.t.logicLab.exitModal.confirmBtn}
          </button>
          <button
            type="button"
            onclick={() => (showExitConfirm = false)}
            class="px-4 py-1 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer"
          >
            {localeStore.t.logicLab.cancelBtn}
          </button>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .writing-vertical-lr {
    writing-mode: vertical-lr;
  }
</style>
