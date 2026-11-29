<script lang="ts">
  import type { CaseData } from "./regexEngine";

  interface Props {
    isOpen: boolean;
    caseData: CaseData;
    score: number;
    elapsedSeconds: number;
    hintsUsed: number;
    callSign: string;
    hasNextCase: boolean;
    onSaveCallSign: (newCallSign: string) => void;
    onBackToArchive: () => void;
    onNextCase: () => void;
  }

  let {
    isOpen,
    caseData,
    score,
    elapsedSeconds,
    hintsUsed,
    callSign,
    hasNextCase,
    onSaveCallSign,
    onBackToArchive,
    onNextCase,
  }: Props = $props();

  let draftCallSign = $state("");

  $effect(() => {
    draftCallSign = callSign;
  });

  function commitCallSign() {
    const cleaned = draftCallSign.trim().toUpperCase() || "WILDAN";
    onSaveCallSign(cleaned);
  }
</script>

{#if isOpen}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    data-testid="case-solved-modal"
  >
    <div
      class="w-full max-w-[480px] bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
      >
        <span>Case Solved — Evidence Verified!</span>
        <button
          type="button"
          class="w-5 h-5 flex items-center justify-center bg-red-600 hover:bg-red-500 border border-white text-white font-bold leading-none"
          onclick={() => {
            commitCallSign();
            onBackToArchive();
          }}
        >
          ×
        </button>
      </div>

      <div class="p-4 space-y-3">
        <!-- Stempel Merah CASE CRACKED -->
        <div
          class="flex items-center justify-between bg-white border border-gray-400 p-3"
        >
          <div>
            <p class="text-xs font-bold text-gray-600">{caseData.codeName}</p>
            <h3 class="text-base font-bold text-black">{caseData.title}</h3>
            <p class="text-xs text-green-700 font-semibold mt-0.5">
              Seluruh bukti valid berhasil diamankan!
            </p>
          </div>
          <div
            class="border-4 border-red-600 text-red-600 font-black text-sm px-2.5 py-1 -rotate-6 tracking-wider uppercase"
          >
            CASE CRACKED
          </div>
        </div>

        <!-- Rincian Skor -->
        <div class="bg-white border border-gray-400 p-3 text-xs space-y-1.5">
          <div class="flex justify-between">
            <span>Base Points:</span>
            <span class="font-mono font-bold">{caseData.basePoints} pts</span>
          </div>
          <div class="flex justify-between text-gray-700">
            <span>Time Penalty ({elapsedSeconds}s × 2):</span>
            <span class="font-mono">-{elapsedSeconds * 2} pts</span>
          </div>
          <div class="flex justify-between text-gray-700">
            <span>Hint Penalty ({hintsUsed} × 150):</span>
            <span class="font-mono">-{hintsUsed * 150} pts</span>
          </div>
          <div
            class="border-t border-gray-300 pt-1.5 flex justify-between text-sm font-bold text-green-700"
          >
            <span>TOTAL CASE SCORE:</span>
            <span class="font-mono">{score} pts</span>
          </div>
        </div>

        <!-- Input Call-Sign Arcade -->
        <div class="space-y-1 text-xs">
          <label
            for="detective-callsign-input"
            class="font-bold text-gray-800 block"
          >
            Detective Call-Sign (Tersimpan otomatis di WiraXP):
          </label>
          <input
            id="detective-callsign-input"
            type="text"
            maxlength="16"
            bind:value={draftCallSign}
            onchange={commitCallSign}
            class="w-full px-2.5 py-1.5 bg-white border-2 border-gray-500 border-b-white border-r-white font-mono font-bold uppercase focus:outline-none"
          />
        </div>

        <!-- Tombol Navigasi -->
        <div class="flex items-center justify-between pt-2">
          <button
            type="button"
            class="px-3 py-1.5 text-xs font-bold border-2 border-white border-b-gray-500 border-r-gray-500 bg-[#ECE9D8] hover:bg-gray-200"
            onclick={() => {
              commitCallSign();
              onBackToArchive();
            }}
          >
            📁 Back to Archives
          </button>

          {#if hasNextCase}
            <button
              type="button"
              class="px-4 py-1.5 text-xs font-bold text-white bg-[#388E3C] hover:bg-[#2E7D32] border-2 border-green-200 border-b-green-900 border-r-green-900"
              onclick={() => {
                commitCallSign();
                onNextCase();
              }}
              data-testid="next-case-btn"
            >
              🚀 Next Case File →
            </button>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}
