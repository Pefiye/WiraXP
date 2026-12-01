<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import { SMART_TIPS } from "./logicEngine";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    nodeCount: number;
    wireCount: number;
  }

  let { nodeCount, wireCount }: Props = $props();
  let tipIndex = $state(0);

  $effect(() => {
    const timer = setInterval(() => {
      tipIndex = (tipIndex + 1) % SMART_TIPS.length;
    }, 30000);

    return () => clearInterval(timer);
  });

  function prevTip() {
    tipIndex = (tipIndex - 1 + SMART_TIPS.length) % SMART_TIPS.length;
  }

  function nextTip() {
    tipIndex = (tipIndex + 1) % SMART_TIPS.length;
  }
</script>

<div
  class="flex items-center justify-between gap-2 px-2 py-1 bg-[#ECE9D8] border-t border-gray-400 text-[10.5px] text-slate-800 select-none"
>
  <div class="flex items-center gap-1.5 min-w-0">
    <button
      type="button"
      onclick={prevTip}
      class="px-1.5 py-0.2 bg-white border border-gray-400 hover:bg-blue-50 font-mono font-bold cursor-pointer shrink-0"
      title="Tip Sebelumnya"
    >
      &lt;
    </button>
    <span class="truncate"><XpIcon name="lightbulb" class="inline w-3 h-3" /> {SMART_TIPS[tipIndex]}</span>
    <button
      type="button"
      onclick={nextTip}
      class="px-1.5 py-0.2 bg-white border border-gray-400 hover:bg-blue-50 font-mono font-bold cursor-pointer shrink-0"
      title="Tip Berikutnya"
    >
      &gt;
    </button>
  </div>

  <div
    class="hidden md:flex items-center gap-2 font-mono text-[10px] text-slate-600 shrink-0"
  >
    <span>{localeStore.t.logicLab.componentsCount(nodeCount)}</span>
    <span>•</span>
    <span>{localeStore.t.logicLab.wiresCount(wireCount)}</span>
    <span>•</span>
    <span>Grid: 16px</span>
  </div>
</div>
