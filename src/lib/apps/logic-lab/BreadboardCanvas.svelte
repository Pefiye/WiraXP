<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";
  import type {
    Bit,
    CircuitEvaluationResult,
    CircuitNode,
    ComponentType,
    WireConnection,
  } from "./logicEngine";
  import {
    playInvalidPinSound,
    playSwitchSound,
    playWireSnapSound,
  } from "./retroSound";

  interface Props {
    nodes: CircuitNode[];
    wires: WireConnection[];
    evaluation: CircuitEvaluationResult;
    isRunning: boolean;
    mode: "puzzle" | "sandbox";
    fileName: string;
    selectedNodeId: string | null;
    oscilloscopeHistory: Array<{ clk: Bit; out: Bit; highCount: number }>;
    onToggleSwitch: (nodeId: string) => void;
    onMoveNode: (nodeId: string, x: number, y: number) => void;
    onDeleteNode: (nodeId: string) => void;
    onAddWire: (
      fromNodeId: string,
      fromPinIndex: number,
      toNodeId: string,
      toPinIndex: number,
    ) => void;
    onDeleteWire: (wireId: string) => void;
    onDropNewComponent: (type: ComponentType, x: number, y: number) => void;
    onSelectNode: (nodeId: string | null) => void;
    isBoardFullscreen?: boolean;
    onToggleBoardFullscreen?: () => void;
  }

  let {
    nodes,
    wires,
    evaluation,
    isRunning,
    mode,
    fileName,
    selectedNodeId,
    oscilloscopeHistory,
    onToggleSwitch,
    onMoveNode,
    onDeleteNode,
    onAddWire,
    onDeleteWire,
    onDropNewComponent,
    onSelectNode,
    isBoardFullscreen = false,
    onToggleBoardFullscreen,
  }: Props = $props();

  let canvasEl = $state<HTMLDivElement | null>(null);
  let zoom = $state(
    typeof window !== "undefined" && window.innerWidth < 640 ? 0.7 : 1,
  );
  let hoveredWireId = $state<string | null>(null);
  let lastPinTouchTime = 0;

  let draggingNode = $state<{
    nodeId: string;
    offsetX: number;
    offsetY: number;
    moved: boolean;
  } | null>(null);

  let panningCanvas = $state<{
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);

  let pendingWire = $state<{
    fromNodeId: string;
    fromPinIndex: number;
    startX: number;
    startY: number;
    cursorX: number;
    cursorY: number;
  } | null>(null);

  function adjustZoom(delta: number) {
    zoom = Math.min(1.5, Math.max(0.6, Number((zoom + delta).toFixed(2))));
  }

  function handleWheelZoom(e: WheelEvent) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      adjustZoom(step);
    }
  }

  function getNodeDimensions(type: ComponentType): {
    width: number;
    height: number;
  } {
    switch (type) {
      case "SWITCH":
      case "CLOCK":
        return { width: 132, height: 68 };
      case "NOT":
        return { width: 124, height: 74 };
      case "AND":
      case "OR":
      case "XOR":
      case "NAND":
      case "NOR":
      case "XNOR":
        return { width: 132, height: 84 };
      case "BULB":
        return { width: 112, height: 88 };
      case "VAULT":
        return { width: 146, height: 112 };
      case "DISPLAY_4BIT":
        return { width: 156, height: 112 };
    }
  }

  function getPinPosition(
    node: CircuitNode,
    direction: "input" | "output",
    pinIndex: number,
  ): { x: number; y: number } {
    const { width, height } = getNodeDimensions(node.type);
    const count = direction === "input" ? node.inputCount : node.outputCount;
    const x = direction === "input" ? node.x : node.x + width;

    if (count <= 1) {
      return { x, y: node.y + Math.round(height / 2) };
    }

    const topPad = 20;
    const usableHeight = height - topPad * 2;
    const step = usableHeight / (count - 1);
    const y = Math.round(node.y + topPad + step * pinIndex);
    return { x, y };
  }

  function buildOrthogonalPath(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    laneOffset = 0,
  ): string {
    const dx = x2 - x1;
    if (Math.abs(y1 - y2) < 2 && dx > 16) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }

    if (dx >= 32) {
      const midX = Math.round((x1 + x2) / 2 + laneOffset);
      const r = Math.min(8, Math.abs(y2 - y1) / 2, Math.abs(midX - x1) / 2);
      const dirY = y2 > y1 ? 1 : -1;
      return [
        `M ${x1} ${y1}`,
        `L ${midX - r} ${y1}`,
        `Q ${midX} ${y1} ${midX} ${y1 + dirY * r}`,
        `L ${midX} ${y2 - dirY * r}`,
        `Q ${midX} ${y2} ${midX + r} ${y2}`,
        `L ${x2} ${y2}`,
      ].join(" ");
    }

    const detourY = Math.max(y1, y2) + 54 + Math.abs(laneOffset);
    const outX = x1 + 24;
    const inX = x2 - 24;
    return `M ${x1} ${y1} L ${outX} ${y1} L ${outX} ${detourY} L ${inX} ${detourY} L ${inX} ${y2} L ${x2} ${y2}`;
  }

  function clientToCanvasCoords(
    clientX: number,
    clientY: number,
  ): { x: number; y: number } {
    if (!canvasEl) return { x: 0, y: 0 };
    const rect = canvasEl.getBoundingClientRect();
    return {
      x: Math.round((clientX - rect.left + canvasEl.scrollLeft) / zoom),
      y: Math.round((clientY - rect.top + canvasEl.scrollTop) / zoom),
    };
  }

  function handleCanvasPointerDown(e: PointerEvent) {
    if (
      (e.target === canvasEl ||
        (e.target as HTMLElement)?.dataset?.canvasBg === "true") &&
      canvasEl
    ) {
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
      panningCanvas = {
        startX: e.clientX,
        startY: e.clientY,
        scrollLeft: canvasEl.scrollLeft,
        scrollTop: canvasEl.scrollTop,
      };
    }
  }

  function handleCanvasPointerMove(e: PointerEvent) {
    if (panningCanvas && canvasEl) {
      canvasEl.scrollLeft =
        panningCanvas.scrollLeft - (e.clientX - panningCanvas.startX);
      canvasEl.scrollTop =
        panningCanvas.scrollTop - (e.clientY - panningCanvas.startY);
      return;
    }

    const pos = clientToCanvasCoords(e.clientX, e.clientY);

    if (draggingNode) {
      const nextX = Math.max(
        16,
        Math.round((pos.x - draggingNode.offsetX) / 16) * 16,
      );
      const nextY = Math.max(
        16,
        Math.round((pos.y - draggingNode.offsetY) / 16) * 16,
      );
      draggingNode.moved = true;
      onMoveNode(draggingNode.nodeId, nextX, nextY);
    }

    if (pendingWire) {
      pendingWire.cursorX = pos.x;
      pendingWire.cursorY = pos.y;
    }
  }

  function handleCanvasPointerUp(e: PointerEvent) {
    if (canvasEl && canvasEl.hasPointerCapture(e.pointerId)) {
      try {
        canvasEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    // If dragging a wire and released over/near an input pin, connect it automatically
    if (pendingWire) {
      const releasePos = clientToCanvasCoords(e.clientX, e.clientY);
      const snapRadius = 24;
      let matchedTarget: { node: CircuitNode; pinIndex: number; dist: number } | null = null;

      for (const candidate of nodes) {
        if (candidate.id === pendingWire.fromNodeId) continue;
        for (let i = 0; i < candidate.inputCount; i++) {
          const pinPos = getPinPosition(candidate, "input", i);
          const dist = Math.hypot(releasePos.x - pinPos.x, releasePos.y - pinPos.y);
          if (dist <= snapRadius && (!matchedTarget || dist < matchedTarget.dist)) {
            matchedTarget = { node: candidate, pinIndex: i, dist };
          }
        }
      }

      if (matchedTarget) {
        const sourceSignal = evaluation.nodeOutputs[pendingWire.fromNodeId] ?? 0;
        onAddWire(
          pendingWire.fromNodeId,
          pendingWire.fromPinIndex,
          matchedTarget.node.id,
          matchedTarget.pinIndex,
        );
        playWireSnapSound(sourceSignal === 1);
        pendingWire = null;
      }
    }

    draggingNode = null;
    panningCanvas = null;
  }

  function handleCanvasClick(e: MouseEvent) {
    if (
      e.target === canvasEl ||
      (e.target as HTMLElement)?.dataset?.canvasBg === "true"
    ) {
      onSelectNode(null);
      pendingWire = null;
    }
  }

  function startNodeDrag(e: PointerEvent, node: CircuitNode) {
    if ((e.target as HTMLElement)?.closest('[data-pin="true"]')) return;
    if ((e.target as HTMLElement)?.closest('[data-no-drag="true"]')) return;

    e.stopPropagation();
    if (canvasEl) {
      try {
        canvasEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    onSelectNode(node.id);
    const pos = clientToCanvasCoords(e.clientX, e.clientY);
    draggingNode = {
      nodeId: node.id,
      offsetX: pos.x - node.x,
      offsetY: pos.y - node.y,
      moved: false,
    };
  }

  function handleOutputPinInteract(
    e: MouseEvent | PointerEvent,
    node: CircuitNode,
    pinIndex: number,
  ) {
    e.stopPropagation();
    const now = Date.now();
    // Prevent mobile pointerdown + synthetic click from immediately canceling pendingWire
    if (e.type === "click" && now - lastPinTouchTime < 400) return;
    if (e.type === "pointerdown") {
      lastPinTouchTime = now;
      if (canvasEl && "pointerId" in e) {
        try {
          canvasEl.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
    }

    const pinPos = getPinPosition(node, "output", pinIndex);

    if (
      pendingWire &&
      pendingWire.fromNodeId === node.id &&
      pendingWire.fromPinIndex === pinIndex
    ) {
      pendingWire = null;
      return;
    }

    pendingWire = {
      fromNodeId: node.id,
      fromPinIndex: pinIndex,
      startX: pinPos.x,
      startY: pinPos.y,
      cursorX: pinPos.x + 24,
      cursorY: pinPos.y,
    };
  }

function handleInputPinInteract(
    e: MouseEvent | PointerEvent,
    targetNode: CircuitNode,
    pinIndex: number,
  ) {
    e.stopPropagation();
    const now = Date.now();
    if (e.type === "click" && now - lastPinTouchTime < 400) return;
    if (e.type === "pointerup") lastPinTouchTime = now;

    if (!pendingWire) {
      playInvalidPinSound();
      return;
    }

    if (pendingWire.fromNodeId === targetNode.id) {
      playInvalidPinSound();
      pendingWire = null;
      return;
    }

    const sourceSignal = evaluation.nodeOutputs[pendingWire.fromNodeId] ?? 0;
    onAddWire(
      pendingWire.fromNodeId,
      pendingWire.fromPinIndex,
      targetNode.id,
      pinIndex,
    );
    playWireSnapSound(sourceSignal === 1);
    pendingWire = null;
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = "copy";
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    const compType = e.dataTransfer?.getData(
      "application/x-logic-component",
    ) as ComponentType | "";
    if (!compType) return;

    const pos = clientToCanvasCoords(e.clientX, e.clientY);
    onDropNewComponent(
      compType,
      Math.max(16, pos.x - 56),
      Math.max(16, pos.y - 36),
    );
  }

  let renderedWires = $derived.by(() => {
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    return wires
      .map((wire, idx) => {
        const fromNode = nodeMap.get(wire.fromNodeId);
        const toNode = nodeMap.get(wire.toNodeId);
        if (!fromNode || !toNode) return null;

        const start = getPinPosition(fromNode, "output", wire.fromPinIndex);
        const end = getPinPosition(toNode, "input", wire.toPinIndex);
        const laneOffset = ((idx % 5) - 2) * 8;
        const path = buildOrthogonalPath(
          start.x,
          start.y,
          end.x,
          end.y,
          laneOffset,
        );
        const signal: Bit = evaluation.wireSignals[wire.id] ?? 0;

        return {
          ...wire,
          start,
          end,
          path,
          signal,
        };
      })
      .filter((w): w is NonNullable<typeof w> => w !== null);
  });

  let oscilloscopePoints = $derived.by(() => {
    const slice = oscilloscopeHistory.slice(-24);
    if (slice.length === 0) return { clk: "0,18 180,18", out: "0,18 180,18" };
    const stepX = 180 / Math.max(1, slice.length - 1);

    const clkCoords: string[] = [];
    const outCoords: string[] = [];

    slice.forEach((sample, i) => {
      const x = Math.round(i * stepX);
      const clkY = sample.clk === 1 ? 4 : 20;
      const outY = sample.out === 1 ? 4 : 20;
      if (i > 0) {
        const prev = slice[i - 1];
        clkCoords.push(`${x},${prev.clk === 1 ? 4 : 20}`);
        outCoords.push(`${x},${prev.out === 1 ? 4 : 20}`);
      }
      clkCoords.push(`${x},${clkY}`);
      outCoords.push(`${x},${outY}`);
    });

    return {
      clk: clkCoords.join(" "),
      out: outCoords.join(" "),
    };
  });
</script>

<div
  class="@container flex flex-col h-full bg-[#ECE9D8] border-2 border-white border-b-[#808080] border-r-[#808080] overflow-hidden select-none"
>
  <!-- Header Papan Breadboard + Kontrol Zoom In/Out -->
  <div
    class="flex flex-wrap items-center justify-between gap-1.5 @sm:gap-2 px-2 @sm:px-2.5 py-1 bg-[#D4D0C8] border-b border-[#808080] text-[11px]"
  >
    <div class="flex items-center gap-1.5 @sm:gap-2 min-w-0">
      <span class="font-bold text-[#003399] truncate">
        {mode === "sandbox" ? localeStore.t.logicLab.canvas.sandboxBreadboard : localeStore.t.logicLab.canvas.circuitBreadboard}
      </span>
      <span class="text-gray-600 font-mono truncate hidden @sm:inline"
        >({fileName})</span
      >
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      {#if pendingWire}
        <span
          class="px-2 py-0.5 bg-amber-200 border border-amber-500 text-amber-950 font-bold text-[10px] animate-pulse"
        >
          {localeStore.t.logicLab.canvas.pendingWireHint}
        </span>
      {/if}

      <span
        class="hidden @sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-xs font-bold text-[10px] border {isRunning
          ? 'bg-emerald-950 text-[#00FF66] border-emerald-600'
          : 'bg-amber-950 text-amber-300 border-amber-600'}"
      >
        <span
          class="w-1.5 h-1.5 rounded-full {isRunning
            ? 'bg-[#00FF66] animate-ping'
            : 'bg-amber-400'}"
        ></span>
        {isRunning ? localeStore.t.logicLab.canvas.liveStatus : localeStore.t.logicLab.canvas.pausedStatus}
      </span>

      <!-- Kontrol Zoom In / Zoom Out -->
      <div
        class="flex items-center bg-white border border-gray-500 text-[10.5px] font-mono shadow-2xs"
        title={localeStore.t.logicLab.canvas.zoomTitle}
      >
        <button
          type="button"
          data-testid="zoom-out-btn"
          class="px-2 py-0.5 hover:bg-blue-100 font-bold cursor-pointer border-r border-gray-300"
          onclick={() => adjustZoom(-0.1)}
          title={localeStore.t.logicLab.canvas.zoomOutTitle}
        >
          −
        </button>
        <button
          type="button"
          data-testid="zoom-reset-btn"
          class="px-2 py-0.5 hover:bg-blue-50 font-bold cursor-pointer min-w-[44px] text-center"
          onclick={() => (zoom = 1)}
          title={localeStore.t.logicLab.canvas.zoomResetTitle}
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          data-testid="zoom-in-btn"
          class="px-2 py-0.5 hover:bg-blue-100 font-bold cursor-pointer border-l border-gray-300"
          onclick={() => adjustZoom(0.1)}
          title={localeStore.t.logicLab.canvas.zoomInTitle}
        >
          +
        </button>
      </div>

      {#if onToggleBoardFullscreen}
        <button
          type="button"
          data-testid="board-fullscreen-btn"
          onclick={onToggleBoardFullscreen}
          class="px-2 py-0.5 font-bold text-[10.5px] border-2 cursor-pointer shadow-2xs {isBoardFullscreen
            ? 'bg-[#0055EA] text-white border-[#003399]'
            : 'bg-[#ECE9D8] hover:bg-white text-[#003399] border-white border-b-gray-600 border-r-gray-600'}"
          title={isBoardFullscreen ? localeStore.t.logicLab.canvas.exitFullscreenTitle : localeStore.t.logicLab.canvas.enterFullscreenTitle}
        >
          {#if isBoardFullscreen}
            <span class="inline-flex items-center gap-1"><XpIcon name="x" size={10} /> {localeStore.t.logicLab.canvas.exitFullBtn}</span>
          {:else}
            <span class="inline-flex items-center gap-1"><XpIcon name="fullscreen" size={10} /> {localeStore.t.logicLab.canvas.fullBtn}</span>
          {/if}
        </button>
      {/if}
    </div>
  </div>

  <!-- Area Kanvas Dot-Grid + Kabel SVG -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    bind:this={canvasEl}
    role="application"
    aria-label={localeStore.t.logicLab.canvas.ariaLabel}
    data-testid="breadboard-canvas"
    data-canvas-bg="true"
    class="relative flex-1 overflow-auto touch-none bg-[#F8FAFC] {panningCanvas
      ? 'cursor-grabbing'
      : 'cursor-crosshair'}"
    style="touch-action: none; background-image: radial-gradient(#CBD5E1 1.35px, transparent 1.35px); background-size: {16 *
      zoom}px {16 * zoom}px;"
    onwheel={handleWheelZoom}
    onpointerdown={handleCanvasPointerDown}
    onpointermove={handleCanvasPointerMove}
    onpointerup={handleCanvasPointerUp}
    onclick={handleCanvasClick}
    onkeydown={(e) => {
      if (e.key === "Escape") pendingWire = null;
      if ((e.key === "Delete" || e.key === "Backspace") && selectedNodeId) {
        onDeleteNode(selectedNodeId);
      }
    }}
    ondragover={handleDragOver}
    ondrop={handleDrop}
  >
    <div
      data-canvas-bg="true"
      class="relative origin-top-left transition-transform duration-75"
      style="transform: scale({zoom}); width: 100%; height: 100%; min-width: 820px; min-height: 480px;"
    >
      <!-- Layer SVG untuk Kabel Sirkuit -->
      <svg
        class="absolute inset-0 w-full h-full pointer-events-none z-10"
        overflow="visible"
      >
        <defs>
          <filter
            id="neon-green-glow"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {#each renderedWires as wire (wire.id)}
          {@const isHigh = wire.signal === 1}
          {@const isHovered = hoveredWireId === wire.id}

          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <path
            d={wire.path}
            fill="none"
            stroke="transparent"
            stroke-width="14"
            class="pointer-events-auto cursor-pointer"
            onmouseenter={() => (hoveredWireId = wire.id)}
            onmouseleave={() => (hoveredWireId = null)}
            onclick={(e) => {
              e.stopPropagation();
              onDeleteWire(wire.id);
            }}
          >
            <title>{localeStore.t.logicLab.canvas.disconnectWireTitle}</title>
          </path>

          <path
            d={wire.path}
            fill="none"
            stroke={isHovered ? "#EF4444" : isHigh ? "#00E65C" : "#555555"}
            stroke-width={isHovered ? 4 : isHigh ? 3.5 : 2.5}
            stroke-linecap="round"
            stroke-linejoin="round"
            filter={isHigh && !isHovered ? "url(#neon-green-glow)" : undefined}
            class="transition-colors duration-150"
          />

          {#if isHigh && isRunning && !isHovered}
            <path
              d={wire.path}
              fill="none"
              stroke="#D1FAE5"
              stroke-width="2"
              stroke-dasharray="6 10"
              stroke-linecap="round"
              class="wire-pulse-flow"
            />
          {/if}

          <circle
            cx={wire.start.x}
            cy={wire.start.y}
            r="3.5"
            fill={isHigh ? "#00FF66" : "#555555"}
          />
          <circle
            cx={wire.end.x}
            cy={wire.end.y}
            r="3.5"
            fill={isHigh ? "#00FF66" : "#555555"}
          />
        {/each}

        {#if pendingWire}
          <path
            d={buildOrthogonalPath(
              pendingWire.startX,
              pendingWire.startY,
              pendingWire.cursorX,
              pendingWire.cursorY,
            )}
            fill="none"
            stroke="#0066CC"
            stroke-width="2.5"
            stroke-dasharray="5 4"
          />
          <circle
            cx={pendingWire.cursorX}
            cy={pendingWire.cursorY}
            r="4.5"
            fill="#0066CC"
          />
        {/if}
      </svg>

      <!-- Layer Komponen Elektronik -->
      {#each nodes as node (node.id)}
        {@const dims = getNodeDimensions(node.type)}
        {@const outputVal = evaluation.nodeOutputs[node.id] ?? 0}
        {@const inputVals = evaluation.nodeInputs[node.id] ?? []}
        {@const isSelected = selectedNodeId === node.id}

        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          data-testid={node.type === "SWITCH"
            ? "toggle-switch"
            : node.type === "AND"
              ? "and-gate"
              : `node-${node.id}`}
          class="absolute z-20 rounded-xs transition-shadow {isSelected
            ? 'ring-2 ring-[#0055EA] shadow-md'
            : 'shadow-xs'}"
          style="left: {node.x}px; top: {node.y}px; width: {dims.width}px; height: {dims.height}px;"
          onpointerdown={(e) => startNodeDrag(e, node)}
        >
          {#if !node.locked && isSelected}
            <button
              type="button"
              data-no-drag="true"
              class="absolute -top-2.5 -right-2.5 z-30 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold leading-none flex items-center justify-center shadow cursor-pointer hover:bg-red-700"
              onclick={(e) => {
                e.stopPropagation();
                onDeleteNode(node.id);
              }}
              title={localeStore.t.logicLab.canvas.deleteComponentTitle}
            >
              ×
            </button>
          {/if}

          <!-- 1. TOGGLE SWITCH / CLOCK -->
          {#if node.type === "SWITCH" || node.type === "CLOCK"}
            {@const isOn = outputVal === 1}
            <div
              class="w-full h-full bg-[#ECE9D8] border-2 border-white border-b-[#7F7F7F] border-r-[#7F7F7F] p-1.5 flex flex-col justify-between cursor-grab active:cursor-grabbing"
            >
              <div
                class="flex items-center justify-between text-[10px] leading-tight"
              >
                <span class="font-bold text-slate-900 truncate"
                  >{node.label}</span
                >
                <span
                  class="font-mono font-bold px-1 rounded-xs {isOn
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-600 text-slate-100'}"
                >
                  {outputVal}
                </span>
              </div>

              <button
                type="button"
                data-no-drag="true"
                class="w-full py-1 px-1.5 rounded-xs border font-mono text-[10px] font-bold flex items-center justify-between transition-all cursor-pointer {isOn
                  ? 'bg-emerald-700 text-[#00FF66] border-emerald-950 shadow-inner'
                  : 'bg-slate-700 text-slate-200 border-slate-900'}"
                onclick={(e) => {
                  e.stopPropagation();
                  onToggleSwitch(node.id);
                  playSwitchSound(!isOn);
                }}
              >
                <span
                  class="w-3.5 h-3.5 rounded-xs transition-transform {isOn
                    ? 'bg-[#00FF66] translate-x-0.5 shadow-[0_0_6px_#00FF66]'
                    : 'bg-slate-400'}"
                ></span>
                <span
                  >{node.type === "CLOCK"
                    ? `CLK / ${outputVal}`
                    : isOn
                      ? "1 / ON"
                      : "0 / OFF"}</span
                >
              </button>

              {#if node.subLabel}
                <div class="text-[8.5px] text-slate-500 font-mono truncate">
                  {node.subLabel}
                </div>
              {/if}
            </div>

            <!-- 2. LOGIC GATES -->
          {:else if ["AND", "OR", "NOT", "XOR", "NAND", "NOR", "XNOR"].includes(node.type)}
            {@const isActive = outputVal === 1}
            <div
              class="w-full h-full bg-[#1E293B] text-white border-2 {isActive
                ? 'border-[#00E65C] shadow-[0_0_10px_rgba(0,230,92,0.35)]'
                : 'border-slate-500'} rounded-xs p-1.5 flex flex-col justify-between cursor-grab active:cursor-grabbing"
            >
              <div
                class="flex items-center justify-between text-[8.5px] font-mono text-slate-300"
              >
                <span>{node.subLabel ?? node.type}</span>
                <span
                  class={isActive
                    ? "text-[#00FF66] font-bold"
                    : "text-slate-400"}
                >
                  OUT:{outputVal}
                </span>
              </div>

              <div class="flex items-center justify-center my-auto">
                <svg
                  width="68"
                  height="36"
                  viewBox="0 0 68 36"
                  class="overflow-visible"
                >
                  {#if node.type === "AND" || node.type === "NAND"}
                    <path
                      d="M 12 4 L 32 4 A 14 14 0 0 1 32 32 L 12 32 Z"
                      fill={isActive ? "rgba(0,255,102,0.16)" : "#0F172A"}
                      stroke={isActive ? "#00FF66" : "#94A3B8"}
                      stroke-width="2"
                    />
                  {:else if node.type === "OR" || node.type === "NOR"}
                    <path
                      d="M 10 4 Q 26 4 44 18 Q 26 32 10 32 Q 19 18 10 4 Z"
                      fill={isActive ? "rgba(0,255,102,0.16)" : "#0F172A"}
                      stroke={isActive ? "#00FF66" : "#94A3B8"}
                      stroke-width="2"
                    />
                  {:else if node.type === "XOR" || node.type === "XNOR"}
                    <path
                      d="M 6 4 Q 15 18 6 32"
                      fill="none"
                      stroke={isActive ? "#00FF66" : "#94A3B8"}
                      stroke-width="2"
                    />
                    <path
                      d="M 12 4 Q 28 4 46 18 Q 28 32 12 32 Q 21 18 12 4 Z"
                      fill={isActive ? "rgba(0,255,102,0.16)" : "#0F172A"}
                      stroke={isActive ? "#00FF66" : "#94A3B8"}
                      stroke-width="2"
                    />
                  {:else if node.type === "NOT"}
                    <polygon
                      points="14,5 42,18 14,31"
                      fill={isActive ? "rgba(0,255,102,0.16)" : "#0F172A"}
                      stroke={isActive ? "#00FF66" : "#94A3B8"}
                      stroke-width="2"
                    />
                  {/if}

                  {#if ["NOT", "NAND", "NOR", "XNOR"].includes(node.type)}
                    <circle
                      cx={node.type === "NOT" ? 46 : 50}
                      cy="18"
                      r="3.5"
                      fill="#0F172A"
                      stroke={isActive ? "#00FF66" : "#94A3B8"}
                      stroke-width="2"
                    />
                  {/if}
                </svg>
              </div>

              <div
                class="flex items-center justify-between text-[9px] font-mono"
              >
                <span class="text-slate-400">IN:{inputVals.join(",")}</span>
                <span class="font-bold tracking-wider text-white"
                  >{node.label}</span
                >
              </div>
            </div>

            <!-- 3. INDICATOR BULB -->
          {:else if node.type === "BULB"}
            {@const isLit = outputVal === 1}
            <div
              class="w-full h-full bg-[#ECE9D8] border-2 border-white border-b-[#7F7F7F] border-r-[#7F7F7F] p-1.5 flex flex-col items-center justify-between cursor-grab active:cursor-grabbing"
            >
              <span
                class="text-[9.5px] font-bold text-slate-800 truncate w-full text-center"
              >
                {node.label}
              </span>

              <div class="relative flex items-center justify-center">
                {#if isLit}
                  <div
                    class="absolute w-11 h-11 rounded-full bg-[#00FF66]/45 blur-xs animate-pulse"
                  ></div>
                {/if}
                <svg
                  width="36"
                  height="40"
                  viewBox="0 0 36 40"
                  class="relative z-10"
                >
                  <path
                    d="M 10 24 A 9 9 0 1 1 26 24 L 23 30 L 13 30 Z"
                    fill={isLit ? "#00FF66" : "#CBD5E1"}
                    stroke={isLit ? "#15803D" : "#64748B"}
                    stroke-width="1.8"
                  />
                  <rect
                    x="13"
                    y="30"
                    width="10"
                    height="5"
                    rx="1"
                    fill="#475569"
                  />
                </svg>
              </div>

              <span
                class="text-[9.5px] font-mono font-bold px-1.5 rounded-xs {isLit
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-300 text-slate-700'}"
              >
                {#if isLit}
                  <XpIcon name="circle-fill" class="inline w-3 h-3" /> ON (1)
                {:else}
                  <XpIcon name="circle" class="inline w-3 h-3" /> OFF (0)
                {/if}
              </span>
            </div>

            <!-- 4. SECRET VAULT LOCK TERPADU (OPSI A: LED + GEMBOK TELUR DALAM 1 TARGET) -->
          {:else if node.type === "VAULT"}
            {@const isUnlocked = outputVal === 1}
            <div
              class="w-full h-full border-2 p-1.5 flex flex-col items-center justify-between cursor-grab active:cursor-grabbing transition-all {isUnlocked
                ? 'bg-emerald-950 border-[#00FF66] text-[#00FF66] shadow-[0_0_16px_rgba(0,255,102,0.55)]'
                : 'bg-[#ECE9D8] border-white border-b-[#7F7F7F] border-r-[#7F7F7F] text-slate-800'}"
            >
              <!-- Status LED Bawaan di Bagian Atas Brankas -->
              <div class="w-full flex items-center justify-between px-1">
                <span class="text-[9px] font-bold truncate">{node.label}</span>
                <span
                  class="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-xs font-mono text-[8.5px] font-bold {isUnlocked
                    ? 'bg-[#00FF66] text-black'
                    : 'bg-slate-600 text-slate-200'}"
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full {isUnlocked
                      ? 'bg-black animate-ping'
                      : 'bg-slate-400'}"
                  ></span>
                  {isUnlocked ? "LED:1" : "LED:0"}
                </span>
              </div>

              <!-- Ikon Gembok Brankas Telur -->
              <svg width="46" height="50" viewBox="0 0 42 46">
                <path
                  d={isUnlocked
                    ? "M 14 18 L 14 8 A 7 7 0 0 1 28 8 L 28 12"
                    : "M 14 21 L 14 13 A 7 7 0 0 1 28 13 L 28 21"}
                  fill="none"
                  stroke={isUnlocked ? "#00FF66" : "#64748B"}
                  stroke-width="3"
                  stroke-linecap="round"
                />
                <path
                  d="M 21 17 C 12 17 9 26 9 33 C 9 40 14 43 21 43 C 28 43 33 40 33 33 C 33 26 30 17 21 17 Z"
                  fill={isUnlocked ? "#16A34A" : "#94A3B8"}
                  stroke={isUnlocked ? "#86EFAC" : "#334155"}
                  stroke-width="2"
                />
                <circle cx="21" cy="29" r="3" fill="#0F172A" />
                <path
                  d="M 21 31 L 21 36"
                  stroke="#0F172A"
                  stroke-width="2.5"
                  stroke-linecap="round"
                />
              </svg>

              <span
                class="text-[9px] font-mono font-bold tracking-tight {isUnlocked
                  ? 'text-[#00FF66]'
                  : 'text-slate-600'}"
              >
                {#if isUnlocked}
                  <XpIcon name="unlock-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.canvas.vaultCracked}
                {:else}
                  <XpIcon name="lock-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.canvas.vaultLocked}
                {/if}
              </span>
            </div>

            <!-- 5. 4-BIT DIGITAL DISPLAY -->
          {:else if node.type === "DISPLAY_4BIT"}
            {@const readout = evaluation.displayValues[node.id] ?? {
              binary: "0000",
              decimal: 0,
              hex: "0",
            }}
            <div
              class="w-full h-full bg-[#1E293B] border-2 border-slate-500 text-white p-2 flex flex-col justify-between cursor-grab active:cursor-grabbing"
            >
              <div
                class="flex items-center justify-between text-[9px] font-mono text-slate-300"
              >
                <span>4-BIT OUTPUT</span>
                <span class="text-[#00FF66]">HEX {readout.hex}</span>
              </div>

              <div
                class="grid grid-cols-4 gap-1 bg-black/70 p-1.5 rounded-xs border border-slate-700"
              >
                {#each readout.binary.split("") as bitChar, bitIdx}
                  <div class="flex flex-col items-center">
                    <span class="text-[8px] text-slate-400 font-mono"
                      >D{3 - bitIdx}</span
                    >
                    <span
                      class="font-mono font-bold text-sm {bitChar === '1'
                        ? 'text-[#00FF66] drop-shadow-[0_0_5px_#00FF66]'
                        : 'text-slate-600'}"
                    >
                      {bitChar}
                    </span>
                  </div>
                {/each}
              </div>

              <div class="text-[9px] font-mono text-center text-slate-300">
                BIN {readout.binary} | DEC {readout.decimal}
              </div>
            </div>
          {/if}

          <!-- PIN INPUT -->
          {#each Array.from({ length: node.inputCount }) as _, pinIdx}
            {@const pinPos = getPinPosition(node, "input", pinIdx)}
            {@const pinVal = inputVals[pinIdx] ?? 0}
            <button
              type="button"
              data-pin="true"
              data-no-drag="true"
              aria-label={localeStore.t.logicLab.canvas.inputPinAria(pinIdx + 1, node.label)}
              class="absolute -left-3.5 sm:-left-2.5 w-6 h-6 sm:w-4 sm:h-4 rounded-full border-2 flex items-center justify-center text-[9px] sm:text-[8px] font-mono font-bold transition-transform hover:scale-125 cursor-pointer {pendingWire
                ? 'bg-amber-300 border-amber-700 text-black animate-bounce'
                : pinVal === 1
                  ? 'bg-[#00FF66] border-emerald-950 text-black'
                  : 'bg-slate-200 border-slate-700 text-slate-800'}"
              style="top: {pinPos.y - node.y - 11}px;"
              onclick={(e) => handleInputPinInteract(e, node, pinIdx)}
              onpointerup={(e) => handleInputPinInteract(e, node, pinIdx)}
              title={localeStore.t.logicLab.canvas.inputPinTitle(pinIdx + 1, pinVal)}
            >
              {pinVal}
            </button>
          {/each}

          <!-- PIN OUTPUT -->
          {#each Array.from({ length: node.outputCount }) as _, pinIdx}
            {@const pinPos = getPinPosition(node, "output", pinIdx)}
            {@const isSourcePending =
              pendingWire?.fromNodeId === node.id &&
              pendingWire?.fromPinIndex === pinIdx}
            <button
              type="button"
              data-pin="true"
              data-no-drag="true"
              aria-label={localeStore.t.logicLab.canvas.outputPinAria(node.label)}
              class="absolute -right-3.5 sm:-right-2.5 w-6 h-6 sm:w-4 sm:h-4 rounded-full border-2 flex items-center justify-center text-[9px] sm:text-[8px] font-mono font-bold transition-transform hover:scale-125 cursor-pointer {isSourcePending
                ? 'bg-[#0055EA] border-white text-white scale-125'
                : outputVal === 1
                  ? 'bg-[#00FF66] border-emerald-950 text-black shadow-[0_0_6px_#00FF66]'
                  : 'bg-slate-700 border-slate-300 text-white'}"
              style="top: {pinPos.y - node.y - 11}px;"
              onpointerdown={(e) => handleOutputPinInteract(e, node, pinIdx)}
              onclick={(e) => handleOutputPinInteract(e, node, pinIdx)}
              title={localeStore.t.logicLab.canvas.outputPinTitle}
            >
              {outputVal}
            </button>
          {/each}
        </div>
      {/each}

      <!-- Mini Oscilloscope untuk Sandbox Mode -->
      {#if mode === "sandbox"}
        <div
          class="absolute bottom-2 right-2 @sm:bottom-3 @sm:right-3 z-20 w-44 @sm:w-56 bg-[#0F172A]/95 text-slate-100 border border-slate-600 rounded-xs p-1.5 @sm:p-2 shadow-lg pointer-events-none"
        >
          <div
            class="flex items-center justify-between text-[8.5px] @sm:text-[9px] font-mono border-b border-slate-700 pb-1 mb-1"
          >
            <span class="text-[#00FF66] font-bold truncate">{localeStore.t.logicLab.canvas.oscilloscopeTitle}</span>
            <span class="shrink-0 ml-1">{localeStore.t.logicLab.canvas.activeNets(evaluation.activeNets)}</span>
          </div>

          <div class="space-y-1">
            <div class="flex items-center gap-1.5">
              <span class="text-[8px] @sm:text-[8.5px] font-mono text-amber-300 w-6 @sm:w-7 shrink-0">CLK</span>
              <svg
                viewBox="0 0 180 24"
                class="w-full h-5 @sm:h-6 bg-black/80 border border-slate-800"
              >
                <polyline
                  fill="none"
                  stroke="#FBBF24"
                  stroke-width="1.6"
                  points={oscilloscopePoints.clk}
                />
              </svg>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="text-[8px] @sm:text-[8.5px] font-mono text-[#00FF66] w-6 @sm:w-7 shrink-0">OUT</span>
              <svg
                viewBox="0 0 180 24"
                class="w-full h-5 @sm:h-6 bg-black/80 border border-slate-800"
              >
                <polyline
                  fill="none"
                  stroke="#00FF66"
                  stroke-width="1.6"
                  points={oscilloscopePoints.out}
                />
              </svg>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>

  <!-- Footer Info Kanvas -->
  <div
    class="flex items-center justify-between px-2 @sm:px-2.5 py-0.5 bg-[#ECE9D8] border-t border-gray-400 text-[10px] text-gray-700 font-mono"
  >
    <span>
      HIGH: <strong class="text-emerald-700">{evaluation.highWireCount}</strong>
      | LOW:
      <strong>{evaluation.lowWireCount}</strong> | {localeStore.t.logicLab.canvas.wiresFooter(wires.length)}
    </span>
    <span class="hidden @sm:inline"
      >{localeStore.t.logicLab.canvas.panZoomFooter}</span
    >
  </div>
</div>

<style>
  @keyframes wireFlow {
    from {
      stroke-dashoffset: 32;
    }
    to {
      stroke-dashoffset: 0;
    }
  }

  .wire-pulse-flow {
    animation: wireFlow 0.75s linear infinite;
  }
</style>
