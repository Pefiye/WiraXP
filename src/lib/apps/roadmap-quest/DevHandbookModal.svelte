<script lang="ts">
  import XpIcon from "$lib/components/os/XpIcon.svelte";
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
      class="w-full max-w-[540px] bg-[#ECE9D8] border-2 border-[#0055EA] shadow-2xl text-black"
    >
      <!-- Title Bar XP -->
      <div
        class="flex items-center justify-between px-3 py-1.5 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
      >
        <span class="inline-flex items-center gap-1"><XpIcon name="book" size={12} /> Developer Field Handbook — 30-Station Reference</span>
        <button
          type="button"
          onclick={onClose}
          class="w-5 h-5 bg-red-600 hover:bg-red-500 border border-white text-white font-bold flex items-center justify-center cursor-pointer"
        >
          ×
        </button>
      </div>

      <!-- Tab Navigasi -->
      <div
        class="flex flex-wrap gap-1 px-3 pt-2 border-b border-gray-400 bg-[#DFDCD0] text-[11px] font-bold"
      >
        <button
          type="button"
          onclick={() => (activeTab = "http")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'http'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="globe" size={10} /></span> HTTP & Security
        </button>
        <button
          type="button"
          onclick={() => (activeTab = "git")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'git'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="git" size={10} /></span> Git & Frontend
        </button>
        <button
          type="button"
          onclick={() => (activeTab = "flexbox")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'flexbox'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="layout-sidebar" size={10} /></span> CSS Flexbox
        </button>
        <button
          type="button"
          onclick={() => (activeTab = "backend")}
          class="px-2.5 py-1 border-t border-l border-r cursor-pointer {activeTab ===
          'backend'
            ? 'bg-white border-gray-500 text-[#0055EA]'
            : 'bg-[#ECE9D8] border-gray-400 text-gray-700'}"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="database" size={10} /></span> Backend & DevOps
        </button>
      </div>

      <!-- Konten Tab -->
      <div
        class="p-4 bg-white m-2.5 border border-gray-400 text-xs space-y-2 leading-relaxed max-h-[300px] overflow-y-auto"
      >
        {#if activeTab === "http"}
          <h4 class="font-bold text-[#0055EA]">
            HTTP Status Codes Cheat Sheet (Act I & II)
          </h4>
          <ul class="space-y-1 font-mono text-[11px]">
            <li>
              <strong>200 / 201:</strong> Sukses (200 OK) atau Resource baru dibuat
              (201 Created).
            </li>
            <li>
              <strong>301 Moved:</strong> Redirect permanen (misal HTTP port 80 ke
              HTTPS 443).
            </li>
            <li>
              <strong>400 / 422:</strong> Input klien salah (400) atau signature
              tidak valid (422).
            </li>
            <li>
              <strong>401 / 403:</strong> Belum login/token habis (401) atau akses/CORS
              ditolak (403).
            </li>
            <li>
              <strong>404 / 409 / 429:</strong> Tidak ditemukan (404), duplikat (409),
              rate-limit (429).
            </li>
            <li>
              <strong>500 / 502 / 503 / 504:</strong> Server crash (500), bad gateway
              (502), penuh (503), timeout (504).
            </li>
          </ul>
        {:else if activeTab === "git"}
          <h4 class="font-bold text-[#0055EA]">Alur Frontend, Git & Build</h4>
          <ul class="space-y-1.5 text-[11px]">
            <li>
              <strong>HTML5 Semantik:</strong> <code>&lt;header&gt;</code> →
              <code>&lt;main&gt;</code>
              → <code>&lt;footer&gt;</code>.
            </li>
            <li>
              <strong>Git Flow:</strong> <code>git add .</code> →
              <code>git commit -m "..."</code>
              → <code>git push origin main</code>.
            </li>
            <li>
              <strong>Async Fetch:</strong> <code>fetch(url)</code> →
              <code>await res.json()</code>
              → <code>renderUI(data)</code>.
            </li>
            <li>
              <strong>Production Deploy:</strong> <code>npm run check</code> →
              <code>npm run build</code>
              → <code>vercel --prod</code>.
            </li>
          </ul>
        {:else if activeTab === "flexbox"}
          <h4 class="font-bold text-[#0055EA]">CSS Flexbox Alignment</h4>
          <p class="text-[11px]">
            Atur kombinasi dua properti ini pada container <code
              >display: flex</code
            >:
          </p>
          <ul class="space-y-1 text-[11px] font-mono">
            <li>
              <strong>justify-content:</strong> Sumbu horizontal (<code
                >flex-start</code
              >
              = kiri, <code>center</code> = tengah, <code>flex-end</code> = kanan).
            </li>
            <li>
              <strong>align-items:</strong> Sumbu vertikal (<code
                >flex-start</code
              >
              = atas, <code>center</code> = tengah, <code>flex-end</code> = bawah).
            </li>
          </ul>
        {:else}
          <h4 class="font-bold text-[#0055EA]">Alur Backend & Cloud DevOps</h4>
          <ul class="space-y-1.5 text-[11px]">
            <li>
              <strong>SQL & ACID:</strong> <code>SELECT → FROM → WHERE</code>
              dan <code>BEGIN → UPDATE → COMMIT</code>.
            </li>
            <li>
              <strong>Redis Cache-Aside:</strong> <code>redis.get()</code> →
              <code>db.query()</code>
              → <code>redis.setex()</code>.
            </li>
            <li>
              <strong>Docker & Terraform:</strong>
              <code>FROM → COPY → CMD</code>
              dan <code>init → plan → apply</code>.
            </li>
            <li>
              <strong>Cloud Release:</strong> <code>trivy scan</code> →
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
          Close Handbook
        </button>
      </div>
    </div>
  </div>
{/if}
