<script module lang="ts">
  export type RoadmapMenuAction =
    | "go-archive"
    | "reset-puzzle"
    | "reset-all-progress"
    | "track-frontend"
    | "track-backend"
    | "track-devops"
    | "use-hint"
    | "open-handbook"
    | "request-exit";

  type MenuHandler = (action: RoadmapMenuAction) => void;

  const handlers = new Map<string, MenuHandler>();

  export function registerRoadmapMenuHandler(
    windowId: string,
    handler: MenuHandler,
  ): () => void {
    handlers.set(windowId, handler);
    return () => {
      handlers.delete(windowId);
    };
  }

  function dispatchMenuAction(
    windowId: string,
    action: RoadmapMenuAction,
  ): void {
    const exact = handlers.get(windowId);
    if (exact) {
      exact(action);
      return;
    }
    const first = handlers.values().next().value;
    if (first) {
      first(action);
    }
  }
</script>

<script lang="ts">
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  let { windowId = "default" }: { windowId?: string } = $props();
  let openMenu = $state<
    "file" | "edit" | "tracks" | "simulation" | "help" | null
  >(null);

  function trigger(action: RoadmapMenuAction) {
    openMenu = null;
    dispatchMenuAction(windowId, action);
  }
</script>

<svelte:window onclick={() => (openMenu = null)} />

<div
  class="relative flex items-center justify-between px-1.5 py-0.5 bg-[#ECE9D8] border-b border-[#ACA899] text-[11px] text-black select-none"
>
  <div class="flex items-center gap-0.5">
    <!-- File -->
    <div class="relative">
      <button
        type="button"
        class="px-2 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-pointer {openMenu ===
        'file'
          ? 'bg-[#316AC5] text-white'
          : ''}"
        onclick={(e) => {
          e.stopPropagation();
          openMenu = openMenu === "file" ? null : "file";
        }}
      >
        File
      </button>
      {#if openMenu === "file"}
        <div
          class="absolute left-0 top-full z-50 w-52 bg-white border border-[#808080] shadow-md py-1 text-[11px]"
        >
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("go-archive")}
          >
            <span class="inline-flex items-center gap-1"><XpIcon name="folder" size={10} /></span> Back to Roadmap Archive
          </button>
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("reset-puzzle")}
          >
            <span class="inline-flex items-center gap-1"><XpIcon name="arrow-repeat" size={10} /></span> Restart Active Station
          </button>
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white text-red-700 cursor-pointer"
            onclick={() => trigger("reset-all-progress")}
          >
            Reset All Track Progress...
          </button>
          <div class="my-1 border-t border-gray-300"></div>
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("request-exit")}
          >
            Exit RoadmapQuest.exe
          </button>
        </div>
      {/if}
    </div>

    <!-- Edit -->
    <div class="relative">
      <button
        type="button"
        class="px-2 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-pointer {openMenu ===
        'edit'
          ? 'bg-[#316AC5] text-white'
          : ''}"
        onclick={(e) => {
          e.stopPropagation();
          openMenu = openMenu === "edit" ? null : "edit";
        }}
      >
        Edit
      </button>
      {#if openMenu === "edit"}
        <div
          class="absolute left-0 top-full z-50 w-44 bg-white border border-[#808080] shadow-md py-1 text-[11px]"
        >
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("reset-puzzle")}
          >
            Clear Puzzle Slots
          </button>
        </div>
      {/if}
    </div>

    <!-- Career Tracks -->
    <div class="relative">
      <button
        type="button"
        class="px-2 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-pointer {openMenu ===
        'tracks'
          ? 'bg-[#316AC5] text-white'
          : ''}"
        onclick={(e) => {
          e.stopPropagation();
          openMenu = openMenu === "tracks" ? null : "tracks";
        }}
      >
        Career Tracks
      </button>
      {#if openMenu === "tracks"}
        <div
          class="absolute left-0 top-full z-50 w-52 bg-white border border-[#808080] shadow-md py-1 text-[11px]"
        >
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("track-frontend")}
          >
            <span class="inline-flex items-center gap-1"><XpIcon name="globe" size={10} /></span> Frontend Web Navigator
          </button>
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("track-backend")}
          >
            <span class="inline-flex items-center gap-1"><XpIcon name="database" size={10} /></span> Backend Engineer
          </button>
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("track-devops")}
          >
            <span class="inline-flex items-center gap-1"><XpIcon name="cloud-fill" size={10} /></span> DevOps Master
          </button>
        </div>
      {/if}
    </div>

    <!-- Simulation -->
    <div class="relative">
      <button
        type="button"
        class="px-2 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-pointer {openMenu ===
        'simulation'
          ? 'bg-[#316AC5] text-white'
          : ''}"
        onclick={(e) => {
          e.stopPropagation();
          openMenu = openMenu === "simulation" ? null : "simulation";
        }}
      >
        Simulation
      </button>
      {#if openMenu === "simulation"}
        <div
          class="absolute left-0 top-full z-50 w-44 bg-white border border-[#808080] shadow-md py-1 text-[11px]"
        >
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("use-hint")}
          >
            <span class="inline-flex items-center gap-1"><XpIcon name="lightbulb" size={10} /></span> Request Hint (-50 XP)
          </button>
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("reset-puzzle")}
          >
            <span class="inline-flex items-center gap-1"><XpIcon name="arrow-repeat" size={10} /></span> Reset Timer & Board
          </button>
        </div>
      {/if}
    </div>

    <!-- Help -->
    <div class="relative">
      <button
        type="button"
        class="px-2 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-pointer {openMenu ===
        'help'
          ? 'bg-[#316AC5] text-white'
          : ''}"
        onclick={(e) => {
          e.stopPropagation();
          openMenu = openMenu === "help" ? null : "help";
        }}
      >
        Help
      </button>
      {#if openMenu === "help"}
        <div
          class="absolute left-0 top-full z-50 w-48 bg-white border border-[#808080] shadow-md py-1 text-[11px]"
        >
          <button
            type="button"
            class="w-full text-left px-3 py-1 hover:bg-[#316AC5] hover:text-white cursor-pointer"
            onclick={() => trigger("open-handbook")}
          >
            <XpIcon name="book-fill" class="w-3 h-3" /> Open Dev Handbook
          </button>
        </div>
      {/if}
    </div>
  </div>

  <span class="text-[10px] text-gray-600 font-semibold pr-1">WiraXP OS</span>
</div>
