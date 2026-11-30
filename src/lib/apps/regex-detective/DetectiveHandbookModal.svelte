<script lang="ts">
  import XpIcon from '../../components/os/XpIcon.svelte';

  interface Props {
    isOpen: boolean;
    onClose: () => void;
  }

  let { isOpen, onClose }: Props = $props();
  let activeTab = $state<"how-to" | "cheatsheet" | "scoring">("how-to");
</script>

{#if isOpen}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    data-testid="handbook-modal"
  >
    <div
      class="w-full max-w-[520px] bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
      >
        <span><XpIcon name="lightbulb-fill" class="inline w-3 h-3" /> Detective Field Manual v1.0</span>
        <button
          type="button"
          class="w-5 h-5 flex items-center justify-center bg-red-600 hover:bg-red-500 border border-white text-white font-bold leading-none"
          onclick={onClose}
          aria-label="Close Handbook"
        >
          ×
        </button>
      </div>

      <!-- Tab Header -->
      <div class="flex gap-1 px-3 pt-3 border-b border-gray-400 text-xs">
        <button
          type="button"
          class="px-3 py-1.5 font-bold rounded-t border border-b-0 {activeTab ===
          'how-to'
            ? 'bg-white text-[#0055EA]'
            : 'bg-[#D4D0C8] text-gray-700'}"
          onclick={() => (activeTab = "how-to")}
        >
          1. How to Play
        </button>
        <button
          type="button"
          class="px-3 py-1.5 font-bold rounded-t border border-b-0 {activeTab ===
          'cheatsheet'
            ? 'bg-white text-[#0055EA]'
            : 'bg-[#D4D0C8] text-gray-700'}"
          onclick={() => (activeTab = "cheatsheet")}
        >
          2. Regex Cheat Sheet
        </button>
        <button
          type="button"
          class="px-3 py-1.5 font-bold rounded-t border border-b-0 {activeTab ===
          'scoring'
            ? 'bg-white text-[#0055EA]'
            : 'bg-[#D4D0C8] text-gray-700'}"
          onclick={() => (activeTab = "scoring")}
        >
          3. Arcade Scoring
        </button>
      </div>

      <!-- Tab Content -->
      <div
        class="p-4 bg-white m-3 mt-0 border border-t-0 border-gray-400 text-xs space-y-3 min-h-[230px]"
      >
        {#if activeTab === "how-to"}
          <div
            class="flex items-center justify-between border-b border-gray-200 pb-1.5"
          >
            <span class="font-bold text-sm text-gray-900">Quick guide</span>
            <span class="text-[10px] font-bold text-gray-500 uppercase"
              >Four steps to crack a case</span
            >
          </div>

          <ol class="space-y-2 text-gray-800">
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >1</span
              >
              <span
                >Read the case target in the right-hand mission briefing.</span
              >
            </li>
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >2</span
              >
              <span
                >Formulate your Regex pattern in the input box (type or click
                token buttons).</span
              >
            </li>
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >3</span
              >
              <span>
                Watch valid evidence text light up in
                <mark class="bg-yellow-300 text-black font-bold px-1"
                  >neon yellow</mark
                >
                in real-time.
              </span>
            </li>
            <li class="flex items-start gap-2">
              <span
                class="px-1.5 py-0.5 bg-[#0055EA] text-white font-bold text-[10px]"
                >4</span
              >
              <span
                >Click <strong>[<XpIcon name="check-lg" class="inline w-3 h-3" /> TEST MATCH]</strong> once all target clues are
                isolated with zero false leads.</span
              >
            </li>
          </ol>

          <div
            class="p-2.5 bg-yellow-50 border border-yellow-300 text-yellow-950"
          >
            <XpIcon name="lightbulb-fill" class="inline w-3 h-3" /> <strong>Tip:</strong> Use
            <code class="font-mono font-bold">\d</code>
            for numbers and
            <code class="font-mono font-bold">&#123;4&#125;</code> for exact length!
          </div>
        {:else if activeTab === "cheatsheet"}
          <div
            class="flex items-center justify-between border-b border-gray-200 pb-1.5"
          >
            <span class="font-bold text-sm text-gray-900"
              >Essential regex tokens</span
            >
            <span class="text-[10px] font-bold text-gray-500 uppercase"
              >Keep this handy</span
            >
          </div>

          <table
            class="w-full border-collapse border border-gray-300 text-left"
          >
            <thead>
              <tr class="bg-[#ECE9D8]">
                <th class="border border-gray-300 px-2 py-1">TOKEN</th>
                <th class="border border-gray-300 px-2 py-1">MEANING</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >\d</td
                >
                <td class="border border-gray-300 px-2 py-1">Digit (0-9)</td>
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >\w</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >Word character (huruf, angka, _)</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >&#123;n&#125;</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >Exact count (tepat n kali)</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >+</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >One or more (1 kali atau lebih)</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >[A-Z]</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >Uppercase (huruf kapital A-Z)</td
                >
              </tr>
              <tr>
                <td
                  class="border border-gray-300 px-2 py-1 font-mono font-bold text-[#0055EA]"
                  >\.</td
                >
                <td class="border border-gray-300 px-2 py-1"
                  >Literal dot (tanda titik asli)</td
                >
              </tr>
            </tbody>
          </table>

          <div
            class="p-2 bg-gray-100 border border-gray-300 font-mono text-[11px]"
          >
            Example: <strong>EGG-\d&#123;4&#125;</strong> →
            <mark class="bg-yellow-300 text-black font-bold px-1">EGG-4029</mark
            >
            <span class="text-gray-600 font-sans">
              (4 digits, one authentic clue)</span
            >
          </div>
        {:else}
          <div class="space-y-2 text-gray-800">
            <div
              class="font-bold text-sm text-gray-900 border-b border-gray-200 pb-1.5"
            >
              Arcade Detective Scoring
            </div>
            <p>Setiap kasus memiliki perhitungan poin otomatis:</p>
            <div
              class="p-2.5 bg-gray-100 border border-gray-300 font-mono text-[11px]"
            >
              Skor = Base Points (1.000 / 1.500) - (Detik × 2) - (Hint × 150)
            </div>
            <p>
              Semakin cepat kamu memecahkan pola tanpa membuka hint, semakin
              tinggi skor yang tersimpan di
              <strong>Detective Profile</strong> (skor minimum per kasus adalah
              <strong>100 pts</strong>).
            </p>
          </div>
        {/if}
      </div>

      <!-- Footer -->
      <div
        class="flex items-center justify-between px-3 pb-3 text-[11px] text-gray-600"
      >
        <span>WiraXP • Field support</span>
        <button
          type="button"
          class="px-4 py-1.5 text-xs font-bold text-black border-2 border-[#0055EA] bg-[#ECE9D8] hover:bg-gray-200"
          onclick={onClose}
        >
          Understood, Back to Case
        </button>
      </div>
    </div>
  </div>
{/if}
