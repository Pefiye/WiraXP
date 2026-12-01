<script module lang="ts">
  export type LogicMenuAction =
    | "open-archive"
    | "open-sandbox"
    | "reset-wires"
    | "reset-experiment"
    | "run-sim"
    | "pause-sim"
    | "open-handbook"
    | "request-exit";

  type MenuHandler = (action: LogicMenuAction) => void;
  const logicMenuHandlers = new Map<string, MenuHandler>();
  const logicMenuArchiveState = new Map<string, boolean>();

  export function registerLogicMenuHandler(
    windowId: string,
    handler: MenuHandler,
  ): () => void {
    logicMenuHandlers.set(windowId, handler);
    return () => {
      logicMenuHandlers.delete(windowId);
      logicMenuArchiveState.delete(windowId);
    };
  }

  export function setLogicMenuArchiveMode(
    windowId: string,
    isArchive: boolean,
  ): void {
    logicMenuArchiveState.set(windowId, isArchive);
  }

  export function dispatchLogicMenuAction(
    windowId: string,
    action: LogicMenuAction,
  ): void {
    logicMenuHandlers.get(windowId)?.(action);
  }
</script>

<script lang="ts">
  import XpIcon from "../../components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";
  import { EXPERIMENTS } from "./logicEngine";
  let { windowId }: { windowId: string } = $props();
  let openMenu = $state<
    "file" | "edit" | "circuit" | "simulation" | "help" | null
  >(null);
  let isArchive = $state(true);

  function toggleMenu(
    menu: "file" | "edit" | "circuit" | "simulation" | "help",
  ) {
    isArchive = logicMenuArchiveState.get(windowId) ?? true;
    openMenu = openMenu === menu ? null : menu;
  }

  function trigger(action: LogicMenuAction, disabled = false) {
    if (disabled) return;
    dispatchLogicMenuAction(windowId, action);
    openMenu = null;
  }
</script>

<div
  class="relative flex flex-wrap items-center px-1 bg-[#ECE9D8] border-b border-gray-300 text-xs text-black select-none"
  onmouseleave={() => (openMenu = null)}
  role="menubar"
  tabindex="-1"
>
  <!-- FILE -->
  <div class="relative">
    <button
      type="button"
      class="px-2 py-1 hover:bg-[#0055EA] hover:text-white cursor-default focus:outline-none"
      onclick={() => toggleMenu("file")}
    >
      {localeStore.t.logicLab.menu.file}
    </button>
    {#if openMenu === "file"}
      <div
        class="absolute left-0 top-full z-40 w-52 bg-[#ECE9D8] border border-gray-500 shadow-md py-1"
      >
        <button
          type="button"
          class="w-full text-left px-3 py-1 hover:bg-[#0055EA] hover:text-white"
          onclick={() => trigger("open-sandbox")}
        >
          {localeStore.t.logicLab.menu.newSandbox}
        </button>
        <button
          type="button"
          class="w-full text-left px-3 py-1 hover:bg-[#0055EA] hover:text-white"
          onclick={() => trigger("open-archive")}
        >
          {localeStore.t.logicLab.menu.openArchive}
        </button>
        <div class="my-1 border-t border-gray-300"></div>
        <button
          type="button"
          class="w-full text-left px-3 py-1 hover:bg-[#0055EA] hover:text-white"
          onclick={() => trigger("request-exit")}
        >
          {localeStore.t.logicLab.menu.exitDesktop}
        </button>
      </div>
    {/if}
  </div>

  <!-- EDIT -->
  <div class="relative">
    <button
      type="button"
      class="px-2 py-1 hover:bg-[#0055EA] hover:text-white cursor-default focus:outline-none"
      onclick={() => toggleMenu("edit")}
    >
      {localeStore.t.logicLab.menu.edit}
    </button>
    {#if openMenu === "edit"}
      <div
        class="absolute left-0 top-full z-40 w-48 bg-[#ECE9D8] border border-gray-500 shadow-md py-1"
      >
        <button
          type="button"
          disabled={isArchive}
          class="w-full text-left px-3 py-1 {isArchive
            ? 'text-gray-400 cursor-not-allowed'
            : 'hover:bg-[#0055EA] hover:text-white'}"
          onclick={() => trigger("reset-wires", isArchive)}
        >
          {localeStore.t.logicLab.menu.resetWires}
        </button>
        <button
          type="button"
          disabled={isArchive}
          class="w-full text-left px-3 py-1 {isArchive
            ? 'text-gray-400 cursor-not-allowed'
            : 'hover:bg-[#0055EA] hover:text-white'}"
          onclick={() => trigger("reset-experiment", isArchive)}
        >
          {localeStore.t.logicLab.menu.resetBoard}
        </button>
      </div>
    {/if}
  </div>

  <!-- CIRCUIT -->
  <div class="relative">
    <button
      type="button"
      class="px-2 py-1 hover:bg-[#0055EA] hover:text-white cursor-default focus:outline-none"
      onclick={() => toggleMenu("circuit")}
    >
      {localeStore.t.logicLab.menu.circuit}
    </button>
    {#if openMenu === "circuit"}
      <div
        class="absolute left-0 top-full z-40 w-48 bg-[#ECE9D8] border border-gray-500 shadow-md py-1"
      >
        <button
          type="button"
          class="w-full text-left px-3 py-1 hover:bg-[#0055EA] hover:text-white"
          onclick={() => trigger("open-archive")}
        >
          {localeStore.t.logicLab.menu.puzzleExperiments(EXPERIMENTS.length)}
        </button>
        <button
          type="button"
          class="w-full text-left px-3 py-1 hover:bg-[#0055EA] hover:text-white"
          onclick={() => trigger("open-sandbox")}
        >
          {localeStore.t.logicLab.menu.freeplaySandbox}
        </button>
      </div>
    {/if}
  </div>

  <!-- SIMULATION -->
  <div class="relative">
    <button
      type="button"
      class="px-2 py-1 hover:bg-[#0055EA] hover:text-white cursor-default focus:outline-none"
      onclick={() => toggleMenu("simulation")}
    >
      {localeStore.t.logicLab.menu.simulation}
    </button>
    {#if openMenu === "simulation"}
      <div
        class="absolute left-0 top-full z-40 w-44 bg-[#ECE9D8] border border-gray-500 shadow-md py-1"
      >
        <button
          type="button"
          disabled={isArchive}
          class="w-full text-left px-3 py-1 {isArchive
            ? 'text-gray-400 cursor-not-allowed'
            : 'hover:bg-[#0055EA] hover:text-white'}"
          onclick={() => trigger("run-sim", isArchive)}
        >
          <XpIcon name="play-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.menu.runSim}
        </button>
        <button
          type="button"
          disabled={isArchive}
          class="w-full text-left px-3 py-1 {isArchive
            ? 'text-gray-400 cursor-not-allowed'
            : 'hover:bg-[#0055EA] hover:text-white'}"
          onclick={() => trigger("pause-sim", isArchive)}
        >
          <XpIcon name="pause-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.menu.pauseSim}
        </button>
      </div>
    {/if}
  </div>

  <!-- HELP -->
  <div class="relative">
    <button
      type="button"
      class="px-2 py-1 hover:bg-[#0055EA] hover:text-white cursor-default focus:outline-none"
      onclick={() => toggleMenu("help")}
    >
      {localeStore.t.logicLab.menu.help}
    </button>
    {#if openMenu === "help"}
      <div
        class="absolute left-0 top-full z-40 w-52 bg-[#ECE9D8] border border-gray-500 shadow-md py-1"
      >
        <button
          type="button"
          class="w-full text-left px-3 py-1 hover:bg-[#0055EA] hover:text-white"
          onclick={() => trigger("open-handbook")}
        >
          {localeStore.t.logicLab.menu.handbook}
        </button>
      </div>
    {/if}
  </div>
</div>
