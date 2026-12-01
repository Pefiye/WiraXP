<script lang="ts">
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import { getAppById, getDesktopApps } from "$lib/apps/registry";
  import { windowManager } from "$lib/stores/windowManager.svelte";
  import { wiraSave } from "$lib/stores/wiraSave.svelte";
  import { localeStore } from "$lib/stores/locale.svelte";
  import { getPlayerName } from "$lib/utils/playerIdentity";

  interface Props {
    windowId: string;
    appId: string;
  }

  interface FeedbackEntry {
    name: string;
    message: string;
    createdAt: string;
  }

  let { windowId, appId }: Props = $props();

  type TabId = "tour" | "apps" | "specs" | "credits";
  let activeTab = $state<TabId>("tour");

  let showOnStartup = $state<boolean>(
    Boolean(wiraSave.getPreference("showWelcomeOnStartup", false)),
  );

  const prefValue = $derived(
    wiraSave.getPreference<boolean>("wireframeTestPref", false),
  );
  function togglePref() {
    wiraSave.setPreference("wireframeTestPref", !prefValue);
  }

  // Layout mode untuk Programs: 'grid' (2-3 kolom) atau 'list' (1 kolom vertikal)
  let programsLayout = $state<"grid" | "list">(
    wiraSave.getPreference<"grid" | "list">("welcomeProgramsLayout", "grid"),
  );

  // State Modal Kritik & Saran
  let showFeedbackModal = $state(false);
  let senderName = $state("");
  let feedbackText = $state("");
  let isSendingFeedback = $state(false);

  // State Popout Feedback Berhasil / Gagal
  let feedbackPopout = $state<{
    isOpen: boolean;
    success: boolean;
    title: string;
    message: string;
  }>({
    isOpen: false,
    success: true,
    title: "",
    message: "",
  });

  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

  // Rate Limiter Client-side: 1x sehari, maks 3x seminggu
  let feedbackCooldown = $derived.by(() => {
    const history = wiraSave.getPreference<number[]>("feedbackTimestamps", []);
    const now = Date.now();
    const validWeek = history.filter((ts) => now - ts < ONE_WEEK_MS);

    // Cek limit harian (1x dalam 24 jam)
    const recent24h = validWeek.filter((ts) => now - ts < ONE_DAY_MS);
    if (recent24h.length >= 1) {
      const waitHours = Math.ceil(
        (ONE_DAY_MS - (now - recent24h[0])) / (60 * 60 * 1000),
      );
      return {
        isLocked: true,
        reason: localeStore.t.welcome.cooldownDaily(waitHours),
      };
    }

    // Cek limit mingguan (maks 3x seminggu)
    if (validWeek.length >= 3) {
      const oldestWeek = Math.min(...validWeek);
      const waitDays = Math.ceil(
        (ONE_WEEK_MS - (now - oldestWeek)) / (24 * 60 * 60 * 1000),
      );
      return {
        isLocked: true,
        reason: localeStore.t.welcome.cooldownWeekly(waitDays),
      };
    }

    return { isLocked: false, reason: "" };
  });

  function toggleStartupPreference(checked: boolean) {
    showOnStartup = checked;
    wiraSave.setPreference("showWelcomeOnStartup", checked);
  }

  function setProgramsLayout(mode: "grid" | "list") {
    programsLayout = mode;
    wiraSave.setPreference("welcomeProgramsLayout", mode);
  }

  function launchApp(targetAppId: string) {
    const targetApp = getAppById(targetAppId);
    if (targetApp) {
      windowManager.openWindow(targetApp);
    }
  }

  function dismiss() {
    windowManager.closeWindow(windowId);
  }

  // Ringkasan progres langsung dari wiraSave preferences
  const appSummaries = $derived.by(() => {
    const logicStats = wiraSave.getPreference<{ solvedExperiments?: number[] }>(
      "logicLabStats",
      {},
    );
    const regexStats = wiraSave.getPreference<{ solvedCaseIds?: string[] }>(
      "regexDetectiveStats",
      {},
    );
    const typerStats = wiraSave.getPreference<{
      totalRuns?: number;
      totalXp?: number;
    }>("codeTyperStats", {});
    const conveyorStats = wiraSave.getPreference<
      Record<string, { bossDefeated?: boolean }>
    >("conveyorAiStats", {});
    const bossesDefeated = Object.values(conveyorStats ?? {}).filter(
      (m) => m?.bossDefeated,
    ).length;
    const roadmapStats = wiraSave.getPreference<{
      completedStations?: Record<string, unknown>;
    }>("roadmapQuestStats", {});
    const roadmapCompleted = Object.keys(
      roadmapStats?.completedStations ?? {},
    ).length;

    const t = localeStore.t.welcome.appSummaries;
    return {
      "logic-lab": {
        tagline: t["logic-lab"].tagline,
        badge: `${logicStats?.solvedExperiments?.length ?? 0}/20 ${t["logic-lab"].badge}`,
      },
      "regex-detective": {
        tagline: t["regex-detective"].tagline,
        badge: `${regexStats?.solvedCaseIds?.length ?? 0}/20 ${t["regex-detective"].badge}`,
      },
      "code-typer": {
        tagline: t["code-typer"].tagline,
        badge: `${typerStats?.totalXp ?? 0} ${t["code-typer"].badge}`,
      },
      "conveyor-ai": {
        tagline: t["conveyor-ai"].tagline,
        badge: `${bossesDefeated}/3 ${t["conveyor-ai"].badge}`,
      },
      "roadmap-quest": {
        tagline: t["roadmap-quest"].tagline,
        badge: `${roadmapCompleted}/30 ${t["roadmap-quest"].badge}`,
      },
      leaderboard: {
        tagline: t.leaderboard.tagline,
        badge: t.leaderboard.badge,
      },
      "wira-tunes": {
        tagline: t["wira-tunes"].tagline,
        badge: t["wira-tunes"].badge,
      },
      notepad: {
        tagline: t.notepad.tagline,
        badge: t.notepad.badge,
      },
      settings: {
        tagline: t.settings.tagline,
        badge: t.settings.badge,
      },
    } as Record<string, { tagline: string; badge: string }>;
  });

  const launchableApps = $derived(
    getDesktopApps().filter((app) => app.appId !== appId),
  );

  const tourFeatures = $derived([
    {
      icon: "controller",
      badge: localeStore.t.welcome.tourFeatures[0].badge,
      title: localeStore.t.welcome.tourFeatures[0].title,
      body: localeStore.t.welcome.tourFeatures[0].body,
      actionLabel: localeStore.t.welcome.tourFeatures[0].actionLabel,
      actionTab: "apps" as const,
    },
    {
      icon: "trophy-fill",
      badge: localeStore.t.welcome.tourFeatures[1].badge,
      title: localeStore.t.welcome.tourFeatures[1].title,
      body: localeStore.t.welcome.tourFeatures[1].body,
      actionLabel: localeStore.t.welcome.tourFeatures[1].actionLabel,
      actionApp: "leaderboard",
    },
    {
      icon: "window-stack",
      badge: localeStore.t.welcome.tourFeatures[2].badge,
      title: localeStore.t.welcome.tourFeatures[2].title,
      body: localeStore.t.welcome.tourFeatures[2].body,
      actionLabel: localeStore.t.welcome.tourFeatures[2].actionLabel,
      actionTab: "apps" as const,
    },
    {
      icon: "floppy-fill",
      badge: localeStore.t.welcome.tourFeatures[3].badge,
      title: localeStore.t.welcome.tourFeatures[3].title,
      body: localeStore.t.welcome.tourFeatures[3].body,
      actionLabel: localeStore.t.welcome.tourFeatures[3].actionLabel,
      actionApp: "settings",
    },
  ]);

  function openFeedbackModal() {
    senderName = getPlayerName();
    feedbackText = "";
    showFeedbackModal = true;
  }

  function cancelFeedbackModal() {
    showFeedbackModal = false;
  }

  function closeFeedbackPopout() {
    feedbackPopout.isOpen = false;
  }

  async function handleSendFeedback(e: Event) {
    e.preventDefault();
    if (feedbackCooldown.isLocked) {
      feedbackPopout = {
        isOpen: true,
        success: false,
        title: localeStore.t.welcome.feedbackErrorTitle,
        message: feedbackCooldown.reason,
      };
      return;
    }

    const cleanedMessage = feedbackText.trim();
    if (!cleanedMessage) {
      feedbackPopout = {
        isOpen: true,
        success: false,
        title: localeStore.t.welcome.feedbackErrorTitle,
        message: localeStore.t.welcome.emptyMessageError,
      };
      return;
    }

    const cleanedName =
      senderName.trim() || getPlayerName() || localeStore.t.welcome.anonymous;
    isSendingFeedback = true;

    try {
      // 1. Simpan salinan lokal di wiraSave
      const existing = wiraSave.getPreference<FeedbackEntry[]>(
        "wiraXPFeedback",
        [],
      );
      const nextList: FeedbackEntry[] = [
        {
          name: cleanedName,
          message: cleanedMessage,
          createdAt: new Date().toISOString(),
        },
        ...existing,
      ];
      wiraSave.setPreference("wiraXPFeedback", nextList);

      // Catat timestamp untuk cooldown 1x sehari & 3x seminggu
      const currentTimestamps = wiraSave.getPreference<number[]>(
        "feedbackTimestamps",
        [],
      );
      const updatedTimestamps = [...currentTimestamps, Date.now()].filter(
        (t) => Date.now() - t < ONE_WEEK_MS,
      );
      wiraSave.setPreference("feedbackTimestamps", updatedTimestamps);
      wiraSave.flushNow();

      // 2. Kirim ke API endpoint
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanedName,
          message: cleanedMessage,
        }),
      });

      const resData = await response.json();
      showFeedbackModal = false;
      feedbackText = "";

      if (response.ok && resData.ok) {
        feedbackPopout = {
          isOpen: true,
          success: true,
          title: localeStore.t.welcome.feedbackSuccessTitle,
          message: localeStore.t.welcome.feedbackSuccessMsg(cleanedName),
        };
      } else {
        feedbackPopout = {
          isOpen: true,
          success: false,
          title: localeStore.t.welcome.feedbackErrorTitle,
          message: resData.message || localeStore.t.welcome.feedbackSavedLocal,
        };
      }
    } catch {
      showFeedbackModal = false;
      feedbackPopout = {
        isOpen: true,
        success: true,
        title: localeStore.t.welcome.feedbackSuccessTitle,
        message: localeStore.t.welcome.feedbackSavedLocal,
      };
    } finally {
      isSendingFeedback = false;
    }
  }
</script>

<!-- Awan pikiran (thought cloud) yang muncul saat potret kreator di-hover -->
{#snippet thoughtCloud(src: string)}
  <div
    aria-hidden="true"
    class="thought-cloud pointer-events-none absolute left-[calc(100%-6px)] -top-4 z-20 opacity-0 scale-50 origin-bottom-left transition-all duration-200 ease-out group-hover/portrait:opacity-100 group-hover/portrait:scale-100"
  >
    <!-- Puff kecil yang menjejak dari potret -->
    <span class="absolute left-0 top-[46px] w-2 h-2 rounded-full bg-white border border-[#ACA899] shadow-xs"></span>
    <span class="absolute left-2 top-[34px] w-3 h-3 rounded-full bg-white border border-[#ACA899] shadow-xs"></span>
    <!-- Gelembung utama -->
    <div class="thought-bubble ml-5 w-14 h-14 p-1 rounded-full bg-white border border-[#ACA899] shadow-md">
      <img {src} alt="" class="w-full h-full rounded-full object-cover" />
    </div>
  </div>
{/snippet}

<div
  class="@container flex flex-col h-full bg-[#ECE9D8] text-neutral-900 select-none relative"
>
  <!-- Classic Windows XP Wizard Top Banner -->
  <div
    class="relative flex items-center justify-between gap-3 px-3 py-2.5 @md:px-5 @md:py-3.5 text-white shrink-0 border-b-2 border-[#002266] shadow-sm"
    style="background: linear-gradient(135deg, #003399 0%, #1c5ed6 55%, #4a90f2 100%);"
  >
    <div class="flex flex-col gap-0.5 z-10 min-w-0">
      <div class="flex items-center gap-x-2 gap-y-1 flex-wrap">
        <span
          class="text-base @md:text-lg font-bold tracking-tight drop-shadow-sm"
        >
          {localeStore.t.welcome.welcomeTo} Wira<span class="text-[#ff9933] italic">XP</span>
        </span>
        <span
          class="hidden @sm:inline text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/15 border border-white/25"
        >
          {localeStore.t.welcome.editionLabel}
        </span>
      </div>
      <p class="text-[11px] @md:text-xs text-blue-100">
        {localeStore.t.welcome.bannerSubtitle}
      </p>
    </div>

    <div
      class="hidden @xs:flex w-9 h-9 @md:w-11 @md:h-11 rounded-lg bg-white/15 border border-white/30 items-center justify-center shadow-inner shrink-0"
    >
      <XpIcon name="pc-display" class="w-5 h-5 @md:w-6 @md:h-6 text-white" />
    </div>
  </div>

  <!-- XP Property-Sheet Style Tabs -->
  <div
    class="flex flex-wrap items-end gap-1 px-2 @md:px-3.5 pt-2.5 bg-[#ECE9D8] border-b border-[#919B9C] shrink-0 [&>button]:whitespace-nowrap [&>button]:px-2 @md:[&>button]:px-3.5"
  >
    <button
      type="button"
      onclick={() => (activeTab = "tour")}
      class="px-3.5 py-1.5 text-xs rounded-t border border-b-0 cursor-pointer transition-colors {activeTab ===
      'tour'
        ? 'bg-[#F7F6F0] border-[#919B9C] font-semibold text-neutral-900 -mb-px pb-[7px] shadow-[inset_0_2px_0_#E68B2C]'
        : 'bg-[#E1DEC9] border-[#ACA899] text-neutral-700 hover:bg-[#EAE7D6]'}"
    >
      {localeStore.t.welcome.tourTab}
    </button>
    <button
      type="button"
      onclick={() => (activeTab = "apps")}
      class="px-3.5 py-1.5 text-xs rounded-t border border-b-0 cursor-pointer transition-colors {activeTab ===
      'apps'
        ? 'bg-[#F7F6F0] border-[#919B9C] font-semibold text-neutral-900 -mb-px pb-[7px] shadow-[inset_0_2px_0_#E68B2C]'
        : 'bg-[#E1DEC9] border-[#ACA899] text-neutral-700 hover:bg-[#EAE7D6]'}"
    >
      {localeStore.t.welcome.appsTab} ({launchableApps.length})
    </button>
    <button
      type="button"
      onclick={() => (activeTab = "specs")}
      class="px-3.5 py-1.5 text-xs rounded-t border border-b-0 cursor-pointer transition-colors {activeTab ===
      'specs'
        ? 'bg-[#F7F6F0] border-[#919B9C] font-semibold text-neutral-900 -mb-px pb-[7px] shadow-[inset_0_2px_0_#E68B2C]'
        : 'bg-[#E1DEC9] border-[#ACA899] text-neutral-700 hover:bg-[#EAE7D6]'}"
    >
      {localeStore.t.welcome.specsTab}
    </button>
    <button
      type="button"
      onclick={() => (activeTab = "credits")}
      class="px-3.5 py-1.5 text-xs rounded-t border border-b-0 cursor-pointer transition-colors {activeTab ===
      'credits'
        ? 'bg-[#F7F6F0] border-[#919B9C] font-semibold text-neutral-900 -mb-px pb-[7px] shadow-[inset_0_2px_0_#E68B2C]'
        : 'bg-[#E1DEC9] border-[#ACA899] text-neutral-700 hover:bg-[#EAE7D6]'}"
    >
      {localeStore.t.welcome.creditsTab}
    </button>
  </div>

  <!-- Tab Content Area: Beri padding lega dan isolasi scrollbar -->
  <div class="flex-1 overflow-y-auto p-2.5 @md:p-4 bg-[#F7F6F0]">
    {#if activeTab === "tour"}
      <div class="flex flex-col gap-3.5">
        <!-- Banner Intro Bergaya Windows XP Help & Support -->
        <div
          class="flex items-start gap-3 p-3 rounded bg-white border border-[#B8D4F8] shadow-2xs"
          style="background: linear-gradient(180deg, #FFFFFF 0%, #F0F6FE 100%);"
        >
          <div
            class="w-10 h-10 rounded-md bg-[#0055EA] text-white flex items-center justify-center shrink-0 shadow-sm"
          >
            <XpIcon name="stars" class="w-5 h-5 text-amber-300" />
          </div>
          <div class="flex flex-col gap-0.5">
            <h3 class="text-xs font-bold text-[#003c74]">
              {localeStore.t.welcome.tourIntroTitle}
            </h3>
            <p class="text-[11px] text-neutral-600 leading-relaxed">
              {localeStore.t.welcome.tourIntroBody}
            </p>
          </div>
        </div>

        <!-- Eye-Catching Retro Feature Cards -->
        <div class="grid grid-cols-1 @lg:grid-cols-2 gap-2.5">
          {#each tourFeatures as feature}
            <div
              class="flex flex-col justify-between p-3 rounded bg-white border border-[#D4D0C8] hover:border-[#7DA2CE] transition-all shadow-2xs hover:shadow-sm group"
            >
              <div class="flex items-start gap-2.5">
                <div
                  class="w-8 h-8 rounded bg-[#EBF3FD] border border-[#B8D4F8] text-[#0053EE] flex items-center justify-center shrink-0 mt-0.5"
                >
                  <XpIcon name={feature.icon} class="w-4 h-4" />
                </div>
                <div class="flex flex-col gap-1 min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span
                      class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-[#E1DDD2] text-neutral-800 border border-[#ACA899]"
                    >
                      {feature.badge}
                    </span>
                  </div>
                  <h4 class="text-xs font-bold text-neutral-900 leading-snug">
                    {feature.title}
                  </h4>
                  <p class="text-[11px] text-neutral-600 leading-relaxed">
                    {feature.body}
                  </p>
                </div>
              </div>

              <div
                class="pt-2.5 mt-2 border-t border-[#F0EFEA] flex justify-end"
              >
                {#if feature.actionTab}
                  <button
                    type="button"
                    onclick={() => (activeTab = feature.actionTab)}
                    class="xp-btn px-2.5 py-1 text-[11px] font-semibold text-[#0055EA] cursor-pointer flex items-center gap-1"
                  >
                    <span>{feature.actionLabel}</span>
                    <span class="text-[9px]">&rarr;</span>
                  </button>
                {:else if feature.actionApp}
                  <button
                    type="button"
                    onclick={() => launchApp(feature.actionApp)}
                    class="xp-btn px-2.5 py-1 text-[11px] font-semibold text-[#0055EA] cursor-pointer flex items-center gap-1"
                  >
                    <span>{feature.actionLabel}</span>
                    <span class="text-[9px]">&rarr;</span>
                  </button>
                {/if}
              </div>
            </div>
          {/each}
        </div>

        <!-- Banner Cepat Mulai Game Utama -->
        <div
          class="flex flex-wrap items-center justify-between gap-2 p-3 rounded bg-[#FFFBEA] border border-[#F2DE8B] shadow-2xs"
        >
          <div class="flex items-center gap-2">
            <XpIcon
              name="lightning-charge-fill"
              class="w-4 h-4 text-amber-600"
            />
            <span class="text-xs text-amber-950 font-bold">
              {localeStore.t.welcome.quickStartPrompt}
            </span>
          </div>
          <button
            type="button"
            onclick={() => launchApp("logic-lab")}
            class="xp-btn px-3 py-1 text-xs font-bold text-emerald-800 cursor-pointer flex items-center gap-1 shrink-0"
          >
            <XpIcon name="play-fill" class="w-3.5 h-3.5 text-emerald-600" />
            {localeStore.t.welcome.playLogicLab}
          </button>
        </div>
      </div>
    {:else if activeTab === "apps"}
      <div class="flex flex-col gap-3">
        <!-- Header Toolbar Programs: Info Total App (Kiri) & Switch Layout (Kanan) -->
        <div
          class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border border-[#D4D0C8] rounded shadow-2xs"
        >
          <div class="flex items-center gap-2">
            <span
              class="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-xs"
            ></span>
            <span class="text-xs font-bold text-neutral-800">
              {localeStore.t.welcome.totalInstalledApps}
              <strong class="text-[#0055EA]">{launchableApps.length}</strong>
            </span>
          </div>

          <!-- Switcher Layout: Grid (Horizontal 2 Kolom) vs List (Vertikal 1 Kolom) -->
          <div class="flex items-center gap-1">
            <span class="text-[11px] text-neutral-500 font-medium mr-1"
              >{localeStore.t.welcome.layout}</span
            >
            <div
              class="inline-flex rounded border border-[#7F9DB9] bg-[#ECE9D8] p-0.5 gap-0.5"
            >
              <button
                type="button"
                onclick={() => setProgramsLayout("grid")}
                title={localeStore.t.welcome.grid}
                class="px-2 py-1 rounded-xs flex items-center gap-1 text-[11px] font-semibold cursor-pointer transition-colors {programsLayout ===
                'grid'
                  ? 'bg-white text-[#0055EA] shadow-xs'
                  : 'text-neutral-700 hover:bg-white/50'}"
              >
                <XpIcon name="grid-fill" class="w-3 h-3" />
                <span class="hidden @sm:inline"
                  >{localeStore.t.welcome.grid}</span
                >
              </button>
              <button
                type="button"
                onclick={() => setProgramsLayout("list")}
                title={localeStore.t.welcome.list}
                class="px-2 py-1 rounded-xs flex items-center gap-1 text-[11px] font-semibold cursor-pointer transition-colors {programsLayout ===
                'list'
                  ? 'bg-white text-[#0055EA] shadow-xs'
                  : 'text-neutral-700 hover:bg-white/50'}"
              >
                <XpIcon name="list-ul" class="w-3.5 h-3.5" />
                <span class="hidden @sm:inline"
                  >{localeStore.t.welcome.list}</span
                >
              </button>
            </div>
          </div>
        </div>

        <!-- Render List Aplikasi: Grid atau List Vertikal dengan Gap Rapi -->
        <div
          class={programsLayout === "grid"
            ? "grid grid-cols-1 @lg:grid-cols-2 @4xl:grid-cols-3 gap-2.5"
            : "flex flex-col gap-2"}
        >
          {#each launchableApps as app}
            {@const meta = appSummaries[app.appId]}
            <div
              class="flex {programsLayout === 'grid'
                ? 'flex-col justify-between h-full'
                : 'flex-wrap items-center justify-between'} p-3 rounded bg-white border border-[#D4D0C8] hover:border-[#7DA2CE] transition-all shadow-2xs hover:shadow-xs group gap-3"
            >
              <div class="flex items-start gap-3 min-w-0 flex-1 basis-56">
                <div
                  class="w-10 h-10 rounded bg-[#F1EFE8] border border-[#D4D0C8] group-hover:border-[#7DA2CE] flex items-center justify-center shrink-0 shadow-2xs transition-colors"
                >
                  <XpIcon
                    name={app.iconName ?? "app"}
                    class="w-6 h-6 text-[#0053EE]"
                  />
                </div>
                <div class="flex flex-col min-w-0 flex-1">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-xs font-bold text-neutral-900 truncate">
                      {app.desktopLabel}
                    </span>
                    {#if meta?.badge}
                      <span
                        class="text-[10px] font-medium px-1.5 py-0.2 rounded bg-[#EBF3FD] text-[#0053EE] border border-[#B8D4F8] shrink-0"
                      >
                        {meta.badge}
                      </span>
                    {/if}
                  </div>
                  <p class="text-[11px] text-neutral-600 line-clamp-2 mt-0.5">
                    {meta?.tagline ?? localeStore.t.welcome.defaultTagline}
                  </p>
                </div>
              </div>

              <div
                class={programsLayout === "grid"
                  ? "flex justify-end pt-2 border-t border-[#F0EFEA] mt-auto"
                  : "shrink-0"}
              >
                <button
                  type="button"
                  onclick={() => launchApp(app.appId)}
                  class="xp-btn px-3 py-1 text-xs font-semibold text-neutral-900 cursor-pointer flex items-center gap-1.5"
                >
                  <XpIcon name="play-fill" class="w-3 h-3 text-[#0053EE]" />
                  {localeStore.t.welcome.launch}
                </button>
              </div>
            </div>
          {/each}
        </div>
      </div>
    {:else if activeTab === "specs"}
      <div class="flex flex-col gap-3 text-xs">
        <div
          class="flex items-center gap-3 @md:gap-4 p-3 @md:p-3.5 rounded bg-white border border-[#D4D0C8] shadow-2xs"
        >
          <div
            class="w-12 h-12 rounded-lg bg-gradient-to-br from-[#226be3] to-[#003ddc] flex items-center justify-center text-white shadow shrink-0"
          >
            <XpIcon name="pc-display" class="w-7 h-7 text-white" />
          </div>
          <div class="flex flex-col gap-0.5">
            <span class="font-bold text-sm text-neutral-900">
              {localeStore.t.welcome.systemSpecsTitle}
            </span>
            <span class="text-neutral-600">
              {localeStore.t.welcome.versionInfo}
            </span>
            <span class="text-[#0055EA] font-semibold text-[11px]">
              {localeStore.t.welcome.registeredTo}
              {getPlayerName()}
            </span>
          </div>
        </div>

        <div
          class="grid grid-cols-1 @sm:grid-cols-[auto_1fr] gap-x-4 gap-y-1 @sm:gap-y-2.5 p-3 @md:p-3.5 rounded bg-white break-words border border-[#D4D0C8] shadow-2xs"
        >
          <div class="text-neutral-500">
            {localeStore.t.welcome.shellEngine}
          </div>
          <div class="font-medium text-neutral-900">
            SvelteKit 3 + Svelte 5 Runes
          </div>

          <div class="text-neutral-500">
            {localeStore.t.welcome.displayTheme}
          </div>
          <div class="font-medium text-neutral-900">{localeStore.t.welcome.themeValue}</div>

          <div class="text-neutral-500">
            {localeStore.t.welcome.storageBackend}
          </div>
          <div class="font-medium text-neutral-900">
            {localeStore.t.welcome.storageValue}
          </div>

          <div class="text-neutral-500">
            {localeStore.t.welcome.openWindows}
          </div>
          <div class="font-medium text-neutral-900">
            {windowManager.windows.length}
            {localeStore.t.welcome.active}
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onclick={() => launchApp("settings")}
            class="xp-btn px-3 py-1 text-xs text-neutral-900 cursor-pointer flex items-center gap-1.5"
          >
            <XpIcon name="gear-fill" class="w-3.5 h-3.5 text-[#0053EE]" />
            {localeStore.t.welcome.openSettings}
          </button>
          <button
            type="button"
            onclick={() => launchApp("leaderboard")}
            class="xp-btn px-3 py-1 text-xs text-neutral-900 cursor-pointer flex items-center gap-1.5"
          >
            <XpIcon name="trophy-fill" class="w-3.5 h-3.5 text-amber-600" />
            {localeStore.t.welcome.leaderboard}
          </button>
        </div>
      </div>
    {:else if activeTab === "credits"}
      <div class="flex flex-col gap-3">
        <div
          class="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-[#D4D0C8]"
        >
          <div>
            <h2 class="text-[13px] font-bold text-[#003c74]">
              {localeStore.t.welcome.createdBy}
            </h2>
            <p class="text-[10px] text-neutral-500">Crack The Egg Edition</p>
          </div>

          <!-- Tombol Kritik & Saran (Di-disable jika sedang cooldown limit 1x sehari / 3x seminggu) -->
          <button
            type="button"
            onclick={openFeedbackModal}
            disabled={feedbackCooldown.isLocked}
            title={feedbackCooldown.isLocked
              ? feedbackCooldown.reason
              : localeStore.t.welcome.feedbackBtn}
            class="xp-btn px-2.5 py-1 text-[11px] font-bold text-[#0053EE] cursor-pointer flex items-center gap-1.5 shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <XpIcon name="chat-left-dots-fill" class="w-3 h-3" />
            <span>{localeStore.t.welcome.feedbackBtn}</span>
          </button>
        </div>

        <!-- Banner peringatan cooldown jika limit feedback aktif -->
        {#if feedbackCooldown.isLocked}
          <div
            class="px-2.5 py-2 bg-amber-50 border border-amber-300 text-amber-900 rounded text-[11px] flex items-center gap-2"
          >
            <XpIcon
              name="clock-history"
              class="w-4 h-4 text-amber-600 shrink-0"
            />
            <span>{feedbackCooldown.reason}</span>
          </div>
        {/if}

        <!-- Kartu Author 1: Wldnz -->
        <div
          class="flex items-start gap-3 p-3 bg-white border border-[#D4D0C8] rounded shadow-2xs"
        >
          <div class="relative shrink-0 group/portrait">
            <div
            class="w-14 h-14 shrink-0 bg-[#EBF3FD] border border-[#B8D4F8] rounded flex items-center justify-center overflow-hidden relative"
          >
            <XpIcon name="person-workspace" class="w-7 h-7 text-[#0053EE]" />
            <img
              src="/images/credits/wldnz.webp"
              alt="Wldnz"
              class="absolute inset-0 w-full h-full object-cover"
              onerror={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
            {@render thoughtCloud("/images/credits/wldnzemoji.jpg")}
          </div>
          <div class="min-w-0 space-y-1">
            <div class="text-xs text-neutral-900 leading-snug">
              <span class="font-bold">Wldnz</span>
              <span class="text-[#0053EE] font-semibold">
                - "Untuk seluruh rekan mahasiswa baru, siswa/i, maupun siapa saja
                yang baru mulai belajar informatika—semoga WiraXP bisa bantu
                kalian memahami hal-hal basic seputar informatika. Terima kasih!"
              </span>
            </div>
            <div class="flex flex-wrap gap-x-3 gap-y-1 pt-1">
              <a
                href="https://github.com/wldnz"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-1 text-[10px] font-bold text-[#003c74] hover:underline"
              >
                <XpIcon name="github" class="w-3 h-3" /> GitHub @wldnz
              </a>
              <a
                href="https://wldnz.xyz"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-1 text-[10px] font-bold text-[#003c74] hover:underline"
              >
                <XpIcon name="globe2" class="w-3 h-3" /> wldnz.xyz
              </a>
            </div>
          </div>
        </div>

        <!-- Kartu Author 2: Pefiye -->
        <div
          class="flex items-start gap-3 p-3 bg-white border border-[#D4D0C8] rounded shadow-2xs"
        >
          <div class="relative shrink-0 group/portrait">
            <div
            class="w-14 h-14 shrink-0 bg-[#EBF3FD] border border-[#B8D4F8] rounded flex items-center justify-center overflow-hidden relative"
          >
            <XpIcon
              name="pc-display-horizontal"
              class="w-7 h-7 text-[#0053EE]"
            />
            <img
              src="/images/credits/pefiye.jpg"
              alt="Pefiye"
              class="absolute inset-0 w-full h-full object-cover"
              onerror={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
            {@render thoughtCloud("/images/credits/pefiyeemoji.png")}
          </div>
          <div class="min-w-0 space-y-1">
            <div class="text-xs text-neutral-900 leading-snug">
              <span class="font-bold">Pefiye</span>
              <span class="text-[#0053EE] font-semibold">
                - "{localeStore.t.welcome.pefiyeQuote}"
              </span>
            </div>
            <div class="flex flex-wrap gap-x-3 gap-y-1 pt-1">
              <a
                href="https://github.com/pefiye"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-1 text-[10px] font-bold text-[#003c74] hover:underline"
              >
                <XpIcon name="github" class="w-3 h-3" /> GitHub @pefiye
              </a>
              <a
                href="https://pefiye.net"
                target="_blank"
                rel="noopener noreferrer"
                class="flex items-center gap-1 text-[10px] font-bold text-[#003c74] hover:underline"
              >
                <XpIcon name="globe2" class="w-3 h-3" /> pefiye.net
              </a>
            </div>
          </div>
        </div>

        <!-- Catatan Etis & Transparansi Teknologi (Direvisi Lebih Elegan) -->
        <div
          class="p-2.5 bg-[#F1EFE8] border border-[#D4D0C8] rounded text-[11px] text-neutral-600 flex items-start gap-2 shadow-2xs"
        >
          <XpIcon
            name="info-circle-fill"
            class="w-4 h-4 text-[#0053EE] shrink-0 mt-0.5"
          />
          <p class="leading-relaxed">
            {localeStore.t.welcome.techNote}
          </p>
        </div>
      </div>
    {/if}
  </div>

  <!-- Classic XP Wizard Footer -->
  <div
    class="flex flex-wrap items-center justify-between gap-2 px-3 @md:px-4 py-2.5 bg-[#ECE9D8] border-t border-[#ACA899] shrink-0 shadow-xs"
  >
    <label
      class="flex items-center gap-2 text-xs text-neutral-800 cursor-pointer"
    >
      <input
        type="checkbox"
        checked={showOnStartup}
        onchange={(e) => toggleStartupPreference(e.currentTarget.checked)}
        class="accent-[#0053EE] cursor-pointer"
      />
      <span>{localeStore.t.welcome.showOnStartup}</span>
    </label>

    <button
      type="button"
      onclick={dismiss}
      class="xp-btn px-4 py-1 text-xs font-semibold text-neutral-900 cursor-pointer"
    >
      {localeStore.t.welcome.closeBtn}
    </button>
  </div>

  <!-- Modal Form Kritik & Saran -->
  {#if showFeedbackModal}
    <div
      class="absolute inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
    >
      <div
        class="w-full max-w-[340px] bg-[#ECE9D8] border-2 border-[#003c74] shadow-2xl text-neutral-900 flex flex-col"
      >
        <div
          class="flex items-center justify-between px-2.5 py-1 bg-gradient-to-r from-[#0055EA] to-[#3E80ED] text-white text-xs font-bold"
        >
          <div class="flex items-center gap-1.5">
            <XpIcon name="chat-left-dots-fill" class="w-3 h-3" />
            <span>{localeStore.t.welcome.feedbackModalTitle}</span>
          </div>
          <button
            type="button"
            onclick={cancelFeedbackModal}
            class="w-4 h-4 bg-red-600 hover:bg-red-500 text-white flex items-center justify-center border border-white/50 cursor-pointer rounded-sm"
          >
            <XpIcon name="x" class="w-3 h-3" />
          </button>
        </div>

        <form
          onsubmit={handleSendFeedback}
          class="p-3 space-y-3 text-xs bg-[#F7F6F0]"
        >
          <div class="space-y-1">
            <label
              for="feedback-name-{windowId}"
              class="font-semibold text-neutral-800"
              >{localeStore.t.welcome.feedbackNameLabel}</label
            >
            <input
              id="feedback-name-{windowId}"
              type="text"
              bind:value={senderName}
              placeholder={getPlayerName()}
              class="w-full px-2 py-1.5 bg-white border-2 border-inset border-[#D4D0C8] focus:outline-none focus:border-[#0055EA]"
            />
          </div>

          <div class="space-y-1">
            <label
              for="feedback-msg-{windowId}"
              class="font-semibold text-neutral-800"
              >{localeStore.t.welcome.feedbackMsgLabel}</label
            >
            <textarea
              id="feedback-msg-{windowId}"
              rows="4"
              bind:value={feedbackText}
              placeholder={localeStore.t.welcome.feedbackPlaceholder}
              class="w-full px-2 py-1.5 bg-white border-2 border-inset border-[#D4D0C8] focus:outline-none focus:border-[#0055EA] resize-none"
            ></textarea>
          </div>

          <div
            class="flex justify-end gap-2 pt-1 border-t border-[#D4D0C8] mt-2"
          >
            <button
              type="button"
              onclick={cancelFeedbackModal}
              disabled={isSendingFeedback}
              class="xp-btn px-4 py-1 font-medium cursor-pointer"
            >
              {localeStore.t.welcome.cancel}
            </button>
            <button
              type="submit"
              disabled={isSendingFeedback}
              class="xp-btn px-4 py-1 font-bold text-[#0055EA] cursor-pointer disabled:opacity-50"
            >
              {isSendingFeedback
                ? localeStore.t.welcome.sending
                : localeStore.t.welcome.send}
            </button>
          </div>
        </form>
      </div>
    </div>
  {/if}

  <!-- Popout Notifikasi Interaktif Beranimasi Halus (Sukses / Gagal) -->
  {#if feedbackPopout.isOpen}
    <div
      class="absolute inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        class="w-full max-w-[320px] bg-[#ECE9D8] border-2 border-[#003c74] shadow-2xl p-4 flex flex-col items-center text-center gap-3 animate-in fade-in zoom-in-95 duration-150"
      >
        <div
          class="w-12 h-12 rounded-full flex items-center justify-center shadow-inner {feedbackPopout.success
            ? 'bg-emerald-100 border-2 border-emerald-500 text-emerald-600'
            : 'bg-red-100 border-2 border-red-500 text-red-600'}"
        >
          <XpIcon
            name={feedbackPopout.success
              ? "check-circle-fill"
              : "exclamation-triangle-fill"}
            class="w-6 h-6"
          />
        </div>

        <div class="flex flex-col gap-1">
          <h4
            class="text-xs font-bold {feedbackPopout.success
              ? 'text-emerald-900'
              : 'text-red-900'}"
          >
            {feedbackPopout.title}
          </h4>
          <p class="text-[11px] text-neutral-700 leading-relaxed">
            {feedbackPopout.message}
          </p>
        </div>

        <button
          type="button"
          onclick={closeFeedbackPopout}
          class="xp-btn px-5 py-1 text-xs font-bold text-neutral-900 cursor-pointer mt-1"
        >
          {localeStore.t.welcome.okBtn}
        </button>
      </div>
    </div>
  {/if}
</div>

<style>
  /* Gelembung mengambang pelan selama hover */
  :global(.group\/portrait:hover) .thought-bubble {
    animation: thought-float 2.4s ease-in-out infinite;
  }

  @keyframes thought-float {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-3px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(.group\/portrait:hover) .thought-bubble {
      animation: none;
    }
  }
</style>
