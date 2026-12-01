<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import { GATE_HANDBOOK } from "./logicEngine";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    isOpen: boolean;
    onClose: () => void;
  }

  let { isOpen, onClose }: Props = $props();
</script>

{#if isOpen}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    data-testid="logic-handbook-modal"
  >
    <div
      class="w-full max-w-[580px] max-h-[88%] flex flex-col bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold shrink-0"
      >
        <span><XpIcon name="lightbulb" class="inline w-3 h-3" /> {localeStore.t.logicLab.handbook.modalTitle}</span>
        <button
          type="button"
          onclick={onClose}
          class="w-5 h-5 bg-red-600 hover:bg-red-500 border border-white text-white font-bold leading-none flex items-center justify-center cursor-pointer"
          aria-label={localeStore.t.logicLab.closeHandbook}
        >
          ×
        </button>
      </div>

      <div class="p-3 overflow-y-auto space-y-2.5 text-xs">
        <div
          class="p-2.5 bg-blue-50 border border-blue-300 text-blue-950 leading-relaxed"
        >
          <strong>{localeStore.t.logicLab.handbook.wiringTitle}</strong> {localeStore.t.logicLab.handbook.wiringInstructions}
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 0.625rem;">
          {#each GATE_HANDBOOK as gate (gate.type)}
            {@const localizedGate = localeStore.t.logicLab.handbook.gates[gate.type]}
            <div
              class="bg-white border border-gray-400 p-2.5 flex flex-col justify-between gap-1.5"
            >
              <div>
                <div class="flex items-center justify-between">
                  <span class="font-bold text-[#003399]">{localizedGate?.name ?? gate.name}</span>
                  <span
                    class="text-[10px] font-mono bg-[#ECE9D8] px-1 border border-gray-400"
                  >
                    {gate.icCode}
                  </span>
                </div>
                <p class="text-[11px] text-gray-700 mt-0.5">{localizedGate?.summary ?? gate.summary}</p>
              </div>

              <div
                class="text-[10.5px] font-mono bg-slate-900 text-[#00FF66] px-2 py-0.5"
              >
                {gate.formula}
              </div>

              <table
                class="w-full border-collapse text-center font-mono text-[10px]"
              >
                <thead>
                  <tr class="bg-[#ECE9D8]">
                    <th class="border border-gray-300 py-0.5">A</th>
                    {#if gate.type !== "NOT"}
                      <th class="border border-gray-300 py-0.5">B</th>
                    {/if}
                    <th class="border border-gray-300 py-0.5">OUT</th>
                  </tr>
                </thead>
                <tbody>
                  {#each gate.rows as r}
                    <tr>
                      <td class="border border-gray-300 py-0.5">{r.a}</td>
                      {#if gate.type !== "NOT"}
                        <td class="border border-gray-300 py-0.5">{r.b}</td>
                      {/if}
                      <td
                        class="border border-gray-300 py-0.5 font-bold {r.out ===
                        1
                          ? 'text-emerald-700 bg-emerald-50'
                          : 'text-gray-600'}"
                      >
                        {r.out}
                      </td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          {/each}
        </div>
      </div>

      <div
        class="flex justify-end px-3 py-2 bg-[#D4D0C8] border-t border-gray-400 shrink-0"
      >
        <button
          type="button"
          onclick={onClose}
          class="px-4 py-1 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-white border-b-gray-600 border-r-gray-600 cursor-pointer"
        >
          {localeStore.t.logicLab.closeHandbook}
        </button>
      </div>
    </div>
  </div>
{/if}
