<script lang="ts">
  import XpIcon from '../../components/os/XpIcon.svelte';
  import { localeStore } from '$lib/stores/locale.svelte';

  interface Props {
    isOpen: boolean;
    onClose: () => void;
  }

  let { isOpen, onClose }: Props = $props();
  let activeTab = $state<"how-to" | "cheatsheet" | "scoring">("how-to");
  let hb = $derived(localeStore.t.regexDetective.handbook);
</script>

{#if isOpen}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/40 p-2 @sm:p-4 overflow-hidden"
    data-testid="handbook-modal"
  >
    <div
      class="w-full max-w-[520px] max-h-full flex flex-col bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black overflow-hidden"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold shrink-0"
      >
        <span class="truncate"><XpIcon name="lightbulb-fill" class="inline w-3 h-3" /> {hb.title}</span>
        <button
          type="button"
          class="w-5 h-5 shrink-0 flex items-center justify-center bg-red-600 hover:bg-red-500 border border-white text-white font-bold leading-none"
          onclick={onClose}
          aria-label={localeStore.t.regexDetective.closeHandbook}
        >
          ×
        </button>
      </div>

      <!-- Tab Header -->
      <div class="flex flex-wrap gap-1 px-2 @sm:px-3 pt-2 @sm:pt-3 border-b border-gray-400 text-[11px] @sm:text-xs shrink-0">
        <button
          type="button"
          class="px-2 @sm:px-3 py-1 @sm:py-1.5 font-bold rounded-t border border-b-0 cursor-pointer {activeTab ===
          'how-to'
            ? 'bg-white text-[#0055EA]'
            : 'bg-[#D4D0C8] text-gray-700'}"
          onclick={() => (activeTab = "how-to")}
        >
          {hb.tabHowTo}
        </button>
        <button
          type="button"
          class="px-2 @sm:px-3 py-1 @sm:py-1.5 font-bold rounded-t border border-b-0 cursor-pointer {activeTab ===
          'cheatsheet'
            ? 'bg-white text-[#0055EA]'
            : 'bg-[#D4D0C8] text-gray-700'}"
          onclick={() => (activeTab = "cheatsheet")}
        >
          {hb.tabCheatsheet}
        </button>
        <button
          type="button"
          class="px-2 @sm:px-3 py-1 @sm:py-1.5 font-bold rounded-t border border-b-0 cursor-pointer {activeTab ===
          'scoring'
            ? 'bg-white text-[#0055EA]'
            : 'bg-[#D4D0C8] text-gray-700'}"
          onclick={() => (activeTab = "scoring")}
        >
          {hb.tabScoring}
        </button>
      </div>

      <!-- Tab Content -->
      <div
        class="p-3 @sm:p-4 bg-white m-2 @sm:m-3 mt-0 border border-t-0 border-gray-400 text-xs space-y-3 flex-1 min-h-0 overflow-y-auto"
      >
        {#if activeTab === "how-to"}
          <div
            class="flex items-center justify-between border-b border-gray-200 pb-1.5"
          >
            <span class="font-bold text-sm text-gray-900">{hb.quickGuideTitle}</span>
            <span class="text-[10px] font-bold text-gray-500 uppercase"
              >{hb.quickGuideSubtitle}</span
            >
          </div>

          <ol class="space-y-2 text-gray-800">
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >1</span
              >
              <span>{hb.steps.s1}</span>
            </li>
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >2</span
              >
              <span>{hb.steps.s2}</span>
            </li>
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >3</span
              >
              <span>
                {hb.steps.s3Before}<mark class="bg-yellow-300 text-black font-bold px-1"
                  >{hb.steps.s3Mark}</mark
                >{hb.steps.s3After}
              </span>
            </li>
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >4</span
              >
              <span
                >{hb.steps.s4Before}<strong>[<XpIcon name="check-lg" class="inline w-3 h-3" /> {hb.steps.s4Button}]</strong>{hb.steps.s4After}</span
              >
            </li>
          </ol>

          <div
            class="p-2.5 bg-yellow-50 border border-yellow-300 text-yellow-950"
          >
            <XpIcon name="lightbulb-fill" class="inline w-3 h-3" /> <strong>{hb.tipLabel}</strong> {hb.tipBody.part1}<code class="font-mono font-bold">\d</code>{hb.tipBody.part2}<code class="font-mono font-bold">&#123;4&#125;</code>{hb.tipBody.part3}
          </div>
        {:else if activeTab === "cheatsheet"}
          <div
            class="flex items-center justify-between border-b border-gray-200 pb-1.5"
          >
            <span class="font-bold text-sm text-gray-900"
              >{hb.cheatTitle}</span
            >
            <span class="text-[10px] font-bold text-gray-500 uppercase"
              >{hb.cheatSubtitle}</span
            >
          </div>

          <table
            class="w-full border-collapse border border-gray-300 text-left"
          >
            <thead>
              <tr class="bg-[#ECE9D8]">
                <th class="border border-gray-300 px-2 py-1">{hb.colToken}</th>
                <th class="border border-gray-300 px-2 py-1">{hb.colMeaning}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >\d</td
                >
                <td class="border border-gray-300 px-2 py-1">{hb.tokens.d}</td>
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >\w</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >{hb.tokens.w}</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >&#123;n&#125;</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >{hb.tokens.n}</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >+</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >{hb.tokens.plus}</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >[A-Z]</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >{hb.tokens.upper}</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >\.</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >{hb.tokens.dot}</td
                >
              </tr>
            </tbody>
          </table>

          <div
            class="p-2 bg-gray-100 border border-gray-300 font-mono text-[11px]"
          >
            {hb.exampleLabel} <strong>EGG-\d&#123;4&#125;</strong> →
            <mark class="bg-yellow-300 text-black font-bold px-1">EGG-4029</mark
            >
            <span class="text-gray-600 font-sans">
              {hb.exampleNote}</span
            >
          </div>
        {:else}
          <div class="space-y-2 text-gray-800">
            <div
              class="font-bold text-sm text-gray-900 border-b border-gray-200 pb-1.5"
            >
              {hb.scoringTitle}
            </div>
            <p>{hb.scoringIntro}</p>
            <div
              class="p-2.5 bg-gray-100 border border-gray-300 font-mono text-[11px]"
            >
              {hb.scoringFormula}
            </div>
            <p>
              {hb.scoringOutro.before}<strong>{hb.scoringOutro.profile}</strong>{hb.scoringOutro.mid}<strong>{hb.scoringOutro.min}</strong>{hb.scoringOutro.after}
            </p>
          </div>
        {/if}
      </div>

      <!-- Footer -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 px-2 @sm:px-3 pb-2 @sm:pb-3 text-[11px] text-gray-600 shrink-0"
      >
        <span>{hb.footerBrand}</span>
        <button
          type="button"
          class="px-4 py-1.5 text-xs font-bold text-black border-2 border-[#0055EA] bg-[#ECE9D8] hover:bg-gray-200"
          onclick={onClose}
        >
          {hb.understoodBtn}
        </button>
      </div>
    </div>
  </div>
{/if}
