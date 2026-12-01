<script lang="ts">
  import type { ComponentType } from "./logicEngine";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    mode: "puzzle" | "sandbox";
    onAddComponent: (type: ComponentType) => void;
    onToggleCollapse?: () => void;
  }

  let { mode, onAddComponent, onToggleCollapse }: Props = $props();
  let searchQuery = $state("");

  type CategoryKey = "inputsTiming" | "logicGates" | "outputsSecurity";

  interface ToolboxItem {
    type: ComponentType;
    category: CategoryKey;
    badge: string;
    sandboxOnly?: boolean;
    testId?: string;
  }

  const ITEMS: ToolboxItem[] = [
    {
      type: "SWITCH",
      category: "inputsTiming",
      badge: "IN",
      sandboxOnly: true,
      testId: "toolbox-switch",
    },
    {
      type: "CLOCK",
      category: "inputsTiming",
      badge: "CLK",
      sandboxOnly: true,
    },
    {
      type: "AND",
      category: "logicGates",
      badge: "7408",
      testId: "toolbox-and-gate",
    },
    {
      type: "OR",
      category: "logicGates",
      badge: "7432",
      testId: "toolbox-or-gate",
    },
    {
      type: "NOT",
      category: "logicGates",
      badge: "7404",
      testId: "toolbox-not-gate",
    },
    {
      type: "XOR",
      category: "logicGates",
      badge: "7486",
      testId: "toolbox-xor-gate",
    },
    {
      type: "NAND",
      category: "logicGates",
      badge: "7400",
      testId: "toolbox-nand-gate",
    },
    {
      type: "NOR",
      category: "logicGates",
      badge: "7402",
      testId: "toolbox-nor-gate",
    },
    {
      type: "XNOR",
      category: "logicGates",
      badge: "74266",
      testId: "toolbox-xnor-gate",
    },
    {
      type: "BULB",
      category: "outputsSecurity",
      badge: "OUT",
      sandboxOnly: true,
    },
    {
      type: "VAULT",
      category: "outputsSecurity",
      badge: "EGG",
      sandboxOnly: true,
    },
    {
      type: "DISPLAY_4BIT",
      category: "outputsSecurity",
      badge: "HEX",
      sandboxOnly: true,
    },
  ];

  let filteredItems = $derived(
    ITEMS.filter((item) => {
      if (mode === "puzzle" && item.sandboxOnly) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const localizedName = localeStore.t.logicLab.toolbox.items[item.type] ?? item.type;
      return (
        localizedName.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      );
    }),
  );

  const categories: CategoryKey[] = [
    "inputsTiming",
    "logicGates",
    "outputsSecurity",
  ];

  function handleDragStart(e: DragEvent, type: ComponentType) {
    if (!e.dataTransfer) return;
    e.dataTransfer.setData("application/x-logic-component", type);
    e.dataTransfer.effectAllowed = "copy";
  }
</script>

<aside
  class="@container flex flex-col h-full bg-[#ECE9D8] border-2 border-white border-b-[#808080] border-r-[#808080] overflow-hidden select-none"
>
  <!-- Header Task Pane Biru XP -->
  <div
    class="px-2.5 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white font-bold text-[11px] flex items-center justify-between"
  >
    <div class="flex items-center gap-1.5 min-w-0">
      <span class="truncate"
        >{mode === "sandbox" ? localeStore.t.logicLab.componentLibrary : localeStore.t.logicLab.toolboxTitle}</span
      >
    </div>
    <div class="flex items-center gap-1 shrink-0">
      <span class="text-[9.5px] font-mono bg-white/20 px-1.5 rounded-xs">
        {mode === "sandbox" ? localeStore.t.logicLab.toolbox.sandboxBadge : localeStore.t.logicLab.toolbox.gatesBadge}
      </span>
      {#if onToggleCollapse}
        <button
          type="button"
          onclick={onToggleCollapse}
          class="w-4 h-4 text-white hover:text-amber-200 text-xs font-bold flex items-center justify-center cursor-pointer"
          title={localeStore.t.logicLab.toolbox.collapseTitle}
          aria-label={localeStore.t.logicLab.toolbox.collapseTitle}
        >
          «
        </button>
      {/if}
    </div>
  </div>

  <!-- Kotak Pencarian Cepat di Sandbox Mode -->
  {#if mode === "sandbox"}
    <div class="p-1.5 bg-[#D4D0C8] border-b border-gray-400">
      <input
        type="text"
        bind:value={searchQuery}
        placeholder={localeStore.t.logicLab.toolbox.searchPlaceholder}
        class="w-full px-2 py-0.5 text-[11px] bg-white border border-[#7F9DB9] focus:outline-none"
      />
    </div>
  {/if}

  <!-- Daftar Komponen -->
  <div class="flex-1 overflow-y-auto p-1.5 space-y-2.5">
    {#each categories as cat}
      {@const itemsInCat = filteredItems.filter((i) => i.category === cat)}
      {#if itemsInCat.length > 0}
        <div>
          <div
            class="text-[9px] font-bold tracking-wider text-[#003399] uppercase mb-1 px-0.5"
          >
            {localeStore.t.logicLab.toolbox.categories[cat]}
          </div>
          <div class="grid grid-cols-1 @[320px]:grid-cols-2 @[500px]:grid-cols-3 gap-1">
            {#each itemsInCat as item (item.type)}
              <button
                type="button"
                draggable="true"
                data-testid={item.testId}
                ondragstart={(e) => handleDragStart(e, item.type)}
                onclick={() => onAddComponent(item.type)}
                class="w-full flex items-center justify-between px-2 py-1.5 text-left text-[11px] bg-white hover:bg-[#E1ECFF] border border-gray-400 hover:border-[#0055EA] active:translate-y-px transition-colors cursor-grab active:cursor-grabbing group min-w-0"
              >
                <span
                  class="font-medium text-slate-900 group-hover:text-[#003399] truncate"
                >
                  {localeStore.t.logicLab.toolbox.items[item.type] ?? item.type}
                </span>
                <span
                  class="text-[9px] font-mono px-1 py-0.2 bg-[#ECE9D8] border border-gray-400 text-gray-700 shrink-0 ml-1"
                >
                  {item.badge}
                </span>
              </button>
            {/each}
          </div>
        </div>
      {/if}
    {/each}
  </div>

  <!-- Footer Petunjuk Toolbox -->
  <div
    class="p-2 bg-[#D4D0C8] border-t border-gray-400 text-[10px] text-gray-700 leading-snug"
  >
    <strong>{localeStore.t.logicLab.toolbox.hintClick}</strong> {localeStore.t.logicLab.toolbox.hintOr} <strong>{localeStore.t.logicLab.toolbox.hintDrag}</strong> {localeStore.t.logicLab.toolbox.hintSuffix}
  </div>
</aside>
