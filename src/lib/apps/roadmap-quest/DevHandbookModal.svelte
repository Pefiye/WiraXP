<script lang="ts">
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";
  interface Props {
    isOpen: boolean;
    onClose: () => void;
  }

  let { isOpen, onClose }: Props = $props();
  let activeTab = $state<"http" | "git" | "flexbox" | "backend">("http");
</script>

{#if isOpen}
  <div
    class="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    data-testid="dev-handbook-modal"
  >
    <div
      class="w-full max-w-[540px] max-h-[90%] flex flex-col bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold shrink-0"
      >
        <span class="inline-flex items-center gap-1 min-w-0 truncate"><XpIcon name="book" size={12} /> <span class="truncate">{localeStore.t.roadmapQuest.handbook.title}</span></span>
        <button
          type="button"
          onclick={onClose}
          class="w-5 h-5 bg-red-600 hover:bg-red-500 border border-white text-white font-bold flex items-center justify-center cursor-pointer shrink-0"
        >
          ×
        </button>
      </div>

      <!-- Tab Navigasi -->
      <div
        class="flex flex-wrap gap-1 px-3 pt-2 border-b border-gray-400 bg-[#DFDCD0] text-[11px] font-bold shrink-0"
      >
        <button
          type="button"
          onclick={() => (activeTab = "http")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'http'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="globe" size={10} /></span> {localeStore.t.roadmapQuest.handbook.tabs.http}
        </button>
        <button
          type="button"
          onclick={() => (activeTab = "git")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'git'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="git" size={10} /></span> {localeStore.t.roadmapQuest.handbook.tabs.git}
        </button>
        <button
          type="button"
          onclick={() => (activeTab = "flexbox")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'flexbox'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="layout-sidebar" size={10} /></span> {localeStore.t.roadmapQuest.handbook.tabs.flexbox}
        </button>
        <button
          type="button"
          onclick={() => (activeTab = "backend")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'backend'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="database" size={10} /></span> {localeStore.t.roadmapQuest.handbook.tabs.backend}
        </button>
      </div>

      <!-- Konten Tab -->
      <div
        class="p-4 bg-white m-2.5 border border-gray-400 text-xs space-y-2 leading-relaxed flex-1 min-h-0 overflow-y-auto"
      >
        {#if activeTab === "http"}
          <h4 class="font-bold text-[#0055EA]">
            {localeStore.t.roadmapQuest.handbook.httpTitle}
          </h4>
          <ul class="space-y-1 font-mono text-[11px]">
            <li>
              <strong>200 / 201:</strong> {localeStore.t.roadmapQuest.handbook.httpDesc200}
            </li>
            <li>
              <strong>301 Moved:</strong> {localeStore.t.roadmapQuest.handbook.httpDesc301}
            </li>
            <li>
              <strong>400 / 422:</strong> {localeStore.t.roadmapQuest.handbook.httpDesc400}
            </li>
            <li>
              <strong>401 / 403:</strong> {localeStore.t.roadmapQuest.handbook.httpDesc401}
            </li>
            <li>
              <strong>404 / 409 / 429:</strong> {localeStore.t.roadmapQuest.handbook.httpDesc404}
            </li>
            <li>
              <strong>500 / 502 / 503 / 504:</strong> {localeStore.t.roadmapQuest.handbook.httpDesc500}
            </li>
          </ul>
        {:else if activeTab === "git"}
          <h4 class="font-bold text-[#0055EA]">{localeStore.t.roadmapQuest.handbook.gitTitle}</h4>
          <ul class="space-y-1.5 text-[11px]">
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.gitSemanticHtml}</strong> <code>&lt;header&gt;</code> →
              <code>&lt;main&gt;</code>
              → <code>&lt;footer&gt;</code>.
            </li>
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.gitFlow}</strong> <code>git add .</code> →
              <code>git commit -m "..."</code>
              → <code>git push origin main</code>.
            </li>
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.gitAsyncFetch}</strong> <code>fetch(url)</code> →
              <code>await res.json()</code>
              → <code>renderUI(data)</code>.
            </li>
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.gitDeploy}</strong> <code>npm run check</code> →
              <code>npm run build</code>
              → <code>vercel --prod</code>.
            </li>
          </ul>
        {:else if activeTab === "flexbox"}
          <h4 class="font-bold text-[#0055EA]">{localeStore.t.roadmapQuest.handbook.flexboxTitle}</h4>
          <p class="text-[11px]">
            {localeStore.t.roadmapQuest.handbook.flexboxIntroPrefix} <code
              >display: flex</code
            > {localeStore.t.roadmapQuest.handbook.flexboxIntroSuffix}
          </p>
          <ul class="space-y-1 text-[11px] font-mono">
            <li>
              <strong>justify-content:</strong> {localeStore.t.roadmapQuest.handbook.flexboxJustifyDesc}
            </li>
            <li>
              <strong>align-items:</strong> {localeStore.t.roadmapQuest.handbook.flexboxAlignDesc}
            </li>
          </ul>
        {:else}
          <h4 class="font-bold text-[#0055EA]">{localeStore.t.roadmapQuest.handbook.backendTitle}</h4>
          <ul class="space-y-1.5 text-[11px]">
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.backendSql}</strong> <code>SELECT → FROM → WHERE</code>
              &amp; <code>BEGIN → UPDATE → COMMIT</code>.
            </li>
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.backendRedis}</strong> <code>redis.get()</code> →
              <code>db.query()</code>
              → <code>redis.setex()</code>.
            </li>
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.backendDocker}</strong>
              <code>FROM → COPY → CMD</code>
              &amp; <code>init → plan → apply</code>.
            </li>
            <li>
              <strong>{localeStore.t.roadmapQuest.handbook.backendCloud}</strong> <code>trivy scan</code> →
              <code>helm upgrade --atomic</code>
              → <code>curl /health</code>.
            </li>
          </ul>
        {/if}
      </div>
      <div class="flex justify-end px-3 pb-3">
        <button
          type="button"
          onclick={onClose}
          class="px-5 py-1 text-xs font-bold bg-[#ECE9D8] hover:bg-gray-200 border-2 border-[#0055EA] cursor-pointer"
        >
          {localeStore.t.roadmapQuest.handbook.close}
        </button>
      </div>
    </div>
  </div>
{/if}
