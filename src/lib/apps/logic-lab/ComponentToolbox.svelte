<script lang="ts">
  import type { ComponentType } from "./logicEngine";

  interface Props {
    mode: "puzzle" | "sandbox";
    onAddComponent: (type: ComponentType) => void;
    onToggleCollapse?: () => void;
  }

  let { mode, onAddComponent, onToggleCollapse }: Props = $props();
  let searchQuery = $state("");

  interface ToolboxItem {
    type: ComponentType;
    name: string;
    category: "INPUTS & TIMING" | "LOGIC GATES" | "OUTPUTS & SECURITY";
    badge: string;
    sandboxOnly?: boolean;
    testId?: string;
  }

  const ITEMS: ToolboxItem[] = [
    {
      type: "SWITCH",
      name: "Toggle Switch (0/1)",
      category: "INPUTS & TIMING",
      badge: "IN",
      sandboxOnly: true,
      testId: "toolbox-switch",
    },
    {
      type: "CLOCK",
      name: "Clock Pulse (1Hz)",
      category: "INPUTS & TIMING",
      badge: "CLK",
      sandboxOnly: true,
    },
    {
      type: "AND",
      name: "AND Gate",
      category: "LOGIC GATES",
      badge: "7408",
      testId: "toolbox-and-gate",
    },
    {
      type: "OR",
      name: "OR Gate",
      category: "LOGIC GATES",
      badge: "7432",
      testId: "toolbox-or-gate",
    },
    {
      type: "NOT",
      name: "NOT Gate",
      category: "LOGIC GATES",
      badge: "7404",
      testId: "toolbox-not-gate",
    },
    {
      type: "XOR",
      name: "XOR Gate",
      category: "LOGIC GATES",
      badge: "7486",
      testId: "toolbox-xor-gate",
    },
    {
      type: "NAND",
      name: "NAND Gate",
      category: "LOGIC GATES",
      badge: "7400",
      testId: "toolbox-nand-gate",
    },
    {
      type: "NOR",
      name: "NOR Gate",
      category: "LOGIC GATES",
      badge: "7402",
      testId: "toolbox-nor-gate",
    },
    {
      type: "XNOR",
      name: "XNOR Gate",
      category: "LOGIC GATES",
      badge: "74266",
      testId: "toolbox-xnor-gate",
    },
    {
      type: "BULB",
      name: "Indicator Bulb",
      category: "OUTPUTS & SECURITY",
      badge: "OUT",
      sandboxOnly: true,
    },
    {
      type: "VAULT",
      name: "Secret Vault Lock",
      category: "OUTPUTS & SECURITY",
      badge: "EGG",
      sandboxOnly: true,
    },
    {
      type: "DISPLAY_4BIT",
      name: "4-Bit Output Display",
      category: "OUTPUTS & SECURITY",
      badge: "HEX",
      sandboxOnly: true,
    },
  ];

  let filteredItems = $derived(
    ITEMS.filter((item) => {
      if (mode === "puzzle" && item.sandboxOnly) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      );
    }),
  );

  const categories: Array<ToolboxItem["category"]> = [
    "INPUTS & TIMING",
    "LOGIC GATES",
    "OUTPUTS & SECURITY",
  ];

  function handleDragStart(e: DragEvent, type: ComponentType) {
    if (!e.dataTransfer) return;
    e.dataTransfer.setData("application/x-logic-component", type);
    e.dataTransfer.effectAllowed = "copy";
  }
</script>

<aside
  class="flex flex-col h-full bg-[#ECE9D8] border-2 border-white border-b-[#808080] border-r-[#808080] overflow-hidden select-none"
>
  <!-- Header Task Pane Biru XP -->
  <div
    class="px-2.5 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white font-bold text-[11px] flex items-center justify-between"
  >
    <div class="flex items-center gap-1.5 min-w-0">
      <span class="truncate"
        >{mode === "sandbox" ? "Component Library" : "Logic Gates Toolbox"}</span
      >
    </div>
    <div class="flex items-center gap-1 shrink-0">
      <span class="text-[9.5px] font-mono bg-white/20 px-1.5 rounded-xs">
        {mode === "sandbox" ? "∞ FREE" : "7 GATES"}
      </span>
      {#if onToggleCollapse}
        <button
          type="button"
          onclick={onToggleCollapse}
          class="w-4 h-4 text-white hover:text-amber-200 text-xs font-bold flex items-center justify-center cursor-pointer"
          title="Collapse Toolbox"
          aria-label="Collapse Toolbox"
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
        placeholder="Cari komponen..."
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
            {cat}
          </div>
          <div class="space-y-1">
            {#each itemsInCat as item (item.type)}
              <button
                type="button"
                draggable="true"
                data-testid={item.testId}
                ondragstart={(e) => handleDragStart(e, item.type)}
                onclick={() => onAddComponent(item.type)}
                class="w-full flex items-center justify-between px-2 py-1.5 text-left text-[11px] bg-white hover:bg-[#E1ECFF] border border-gray-400 hover:border-[#0055EA] active:translate-y-px transition-colors cursor-grab active:cursor-grabbing group"
              >
                <span
                  class="font-medium text-slate-900 group-hover:text-[#003399] truncate"
                >
                  {item.name}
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
    <strong>Klik</strong> atau <strong>Drag</strong> gerbang logika ke papan sirkuit
    di tengah.
  </div>
</aside>
