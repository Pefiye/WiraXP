<script lang="ts">
	import XpIcon from "../../components/os/XpIcon.svelte";
  import type {
    ExperimentDefinition,
    ExperimentValidationResult,
  } from "./logicEngine";
  import { localeStore } from "$lib/stores/locale.svelte";

  interface Props {
    experiment: ExperimentDefinition;
    validation: ExperimentValidationResult;
    wireCount: number;
    onVerifyLevel: () => void;
    onToggleCollapse?: () => void;
  }

  let { experiment, validation, wireCount, onVerifyLevel, onToggleCollapse }: Props = $props();
  let showHint = $state(false);

  $effect(() => {
    void experiment.id;
    showHint = false;
  });

  const localizedExp = $derived(localeStore.t.logicLab.experiments[experiment.id]);

  const localizedFeedback = $derived.by(() => {
    if (validation.isSolved) {
      return localeStore.t.logicLab.feedback.circuitVerified;
    }
    if (!validation.hasRequiredGatesInPath) {
      return localeStore.t.logicLab.feedback.requiredGate(experiment.requiredGates.join(' + '));
    }
    if (!validation.allTruthTablePassed) {
      return localeStore.t.logicLab.feedback.truthTableMismatch;
    }
    if (!validation.isLiveOutputHigh) {
      return localeStore.t.logicLab.feedback.adjustSwitches;
    }
    return localeStore.t.logicLab.feedback.connectGate;
  });
</script>

<aside
  class="flex flex-col h-full bg-[#ECE9D8] border-2 border-white border-b-[#808080] border-r-[#808080] overflow-hidden select-none"
>
  <!-- Header Task Pane Biru XP -->
  <div
    class="px-2.5 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white font-bold text-[11px] flex items-center justify-between"
  >
    <div class="flex items-center gap-1.5 min-w-0">
      <span class="truncate">{localeStore.t.logicLab.missionBriefingTitle}</span>
    </div>
    <div class="flex items-center gap-1 shrink-0">
      <span class="text-[9.5px] font-mono bg-white/20 px-1.5 rounded-xs">
        {experiment.difficulty}
      </span>
      {#if onToggleCollapse}
        <button
          type="button"
          onclick={onToggleCollapse}
          class="w-4 h-4 text-white hover:text-amber-200 text-xs font-bold flex items-center justify-center cursor-pointer"
          title={localeStore.t.logicLab.mission.collapseTitle}
          aria-label={localeStore.t.logicLab.mission.collapseTitle}
        >
          »
        </button>
      {/if}
    </div>
  </div>

  <div class="flex-1 overflow-y-auto p-2 space-y-2.5 text-[11px]">
    <!-- Kartu Target Misi -->
    <div class="bg-white border border-gray-400 p-2.5 space-y-1.5">
      <div class="text-[9.5px] font-bold text-[#003399] uppercase">
        {experiment.codeName}
      </div>
      <h3 class="font-bold text-xs text-slate-900 leading-snug">
        {localizedExp ? localizedExp.title : experiment.title}
      </h3>
      <p class="text-[11px] text-slate-700 leading-relaxed">
        {localizedExp ? localizedExp.objective : experiment.objective}
      </p>

      <div
        class="bg-blue-50 border border-blue-200 px-2 py-1 font-mono text-[10px] text-blue-950"
      >
        {localeStore.t.logicLab.targetLabel} <strong>{experiment.targetSummary}</strong>
      </div>
    </div>

    <!-- Kartu Live Output Status -->
    <div
      class="border p-2.5 transition-colors {validation.isSolved
        ? 'bg-emerald-950 border-[#00FF66] text-[#00FF66]'
        : 'bg-white border-gray-400 text-slate-800'}"
    >
      <div
        class="flex items-center justify-between text-[9.5px] font-bold uppercase mb-1"
      >
        <span>● {localeStore.t.logicLab.liveOutput}</span>
        <span class="font-mono"
          >{localeStore.t.logicLab.parWires(wireCount, experiment.parWires)}</span
        >
      </div>
      <p class="text-[11px] font-bold leading-snug">
        {localizedFeedback}
      </p>
    </div>

    <!-- Tabel Kebenaran (Truth Table) -->
    <div class="bg-white border border-gray-400 p-2 overflow-x-auto">
      <div
        class="flex items-center justify-between text-[9.5px] font-bold text-slate-700 uppercase mb-1.5 min-w-[200px]"
      >
        <span>{experiment.primaryGate} {localeStore.t.logicLab.mission.gateSuffix} • {localeStore.t.logicLab.truthTable}</span>
        <span class="text-[9px] text-slate-500">{localeStore.t.logicLab.mission.liveCheck}</span>
      </div>

      <table class="w-full border-collapse text-center font-mono text-[10.5px]">
        <thead>
          <tr class="bg-[#ECE9D8] text-slate-800">
            {#each experiment.inputOrder as swId}
              <th class="border border-gray-300 py-0.5 px-1">
                {experiment.inputLabels[swId] ?? swId}
              </th>
            {/each}
            <th class="border border-gray-300 py-0.5 px-1">EXP</th>
            <th class="border border-gray-300 py-0.5 px-1">OUT</th>
          </tr>
        </thead>
        <tbody>
          {#each validation.truthTableStatuses as row (row.rowIndex)}
            <tr
              class={row.isCurrentLiveRow
                ? "bg-emerald-100 font-bold text-emerald-950"
                : "text-slate-700"}
            >
              {#each experiment.inputOrder as swId}
                <td class="border border-gray-300 py-0.5 px-1"
                  >{row.inputs[swId]}</td
                >
              {/each}
              <td class="border border-gray-300 py-0.5 px-1"
                >{row.expectedOutput}</td
              >
              <td
                class="border border-gray-300 py-0.5 px-1 {row.passed
                  ? 'text-emerald-700 font-bold'
                  : 'text-red-600'}"
              >
                {row.actualOutput}
                {#if row.passed}<XpIcon name="check" class="inline w-3 h-3" />{/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Checklist Keamanan Brankas -->
    <div class="bg-white border border-gray-400 p-2 space-y-1 text-[10.5px]">
      <div
        class="flex items-center gap-1.5 {validation.hasRequiredGatesInPath
          ? 'text-emerald-700 font-bold'
          : 'text-slate-500'}"
      >
        <span>{#if validation.hasRequiredGatesInPath}<XpIcon name="check" class="inline w-3 h-3" />{:else}<XpIcon name="circle" class="inline w-3 h-3" />{/if}</span>
        <span
          >{localeStore.t.logicLab.mission.checklistGatePath(experiment.requiredGates.join(" + "))}</span
        >
      </div>
      <div
        class="flex items-center gap-1.5 {validation.allTruthTablePassed
          ? 'text-emerald-700 font-bold'
          : 'text-slate-500'}"
      >
        <span>{#if validation.allTruthTablePassed}<XpIcon name="check" class="inline w-3 h-3" />{:else}<XpIcon name="circle" class="inline w-3 h-3" />{/if}</span>
        <span>{localeStore.t.logicLab.mission.checklistTruthTable}</span>
      </div>
      <div
        class="flex items-center gap-1.5 {validation.vaultUnlocked
          ? 'text-emerald-700 font-bold'
          : 'text-slate-500'}"
      >
        <span>{#if validation.vaultUnlocked}<XpIcon name="check" class="inline w-3 h-3" />{:else}<XpIcon name="circle" class="inline w-3 h-3" />{/if}</span>
        <span>{localeStore.t.logicLab.mission.checklistVaultUnlocked}</span>
      </div>
    </div>

    <!-- Hint Bantuan -->
    <div>
      <button
        type="button"
        onclick={() => (showHint = !showHint)}
        class="w-full py-1 px-2 text-[10.5px] font-bold bg-[#ECE9D8] hover:bg-amber-100 border border-gray-400 text-slate-800 cursor-pointer"
      >
        {#if showHint}
          <XpIcon name="eye-slash" class="inline w-3 h-3" /> {localeStore.t.logicLab.mission.hideHint}
        {:else}
          <XpIcon name="lightbulb" class="inline w-3 h-3" /> {localeStore.t.logicLab.mission.showHint}
        {/if}
      </button>

      {#if showHint}
        <div
          class="mt-1.5 p-2 bg-amber-50 border border-amber-300 text-[10.5px] text-amber-950 leading-relaxed"
        >
          {localizedExp ? localizedExp.hint : experiment.hint}
        </div>
      {/if}
    </div>
  </div>

  <!-- Tombol Verifikasi & Selesaikan Level -->
  <div class="p-2 bg-[#D4D0C8] border-t border-gray-400">
    <button
      type="button"
      data-testid="verify-level-btn"
      onclick={onVerifyLevel}
      disabled={!validation.isSolved}
      class="w-full py-2 px-2.5 text-[11px] font-bold border-2 transition-all cursor-pointer {validation.isSolved
        ? 'bg-[#388E3C] hover:bg-[#2E7D32] text-white border-green-200 border-b-green-950 border-r-green-950 shadow-sm'
        : 'bg-gray-300 text-gray-500 border-gray-200 border-b-gray-400 border-r-gray-400 cursor-not-allowed'}"
    >
      {#if validation.isSolved}
        [ <XpIcon name="check" class="inline w-3 h-3" /> {localeStore.t.logicLab.mission.verifyCompleteBtn} ]
      {:else}
        <XpIcon name="lock-fill" class="inline w-3 h-3" /> {localeStore.t.logicLab.mission.wireToUnlockBtn}
      {/if}
    </button>
  </div>
</aside>
