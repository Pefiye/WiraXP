<script lang="ts">
  import { onMount } from "svelte";
  import XpIcon from "$lib/components/os/XpIcon.svelte";
  import type { AppComponentProps } from "$lib/types/os";
  import { localeStore } from "$lib/stores/locale.svelte";
  import {
    wiraTunesStore,
    addYouTubeTrack,
    removeTrack,
    resetDefaultPlaylist,
    updateTrackTitle,
    playNext,
    playPrev,
  } from "../../stores/wiraTunesStore.svelte";

  interface YTPlayerInstance {
    destroy: () => void;
    setVolume: (volume: number) => void;
    getCurrentTime: () => number;
    getDuration: () => number;
    loadVideoById: (videoId: string) => void;
    playVideo: () => void;
    pauseVideo: () => void;
    seekTo: (seconds: number, allowSeekAhead: boolean) => void;
    setPlaybackRate: (suggestedRate: number) => void;
    getVideoData?: () => { title?: string; video_id?: string };
  }

  interface YouTubeWindow extends Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
          };
        },
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }

  let { windowId, appId }: AppComponentProps = $props();

  let inputUrl = $state("");
  let customTitle = $state("");
  let isAdding = $state(false);
  let statusFeedback = $state<{ type: "ok" | "err"; text: string } | null>(
    null,
  );
  let activeView = $state<"player" | "guidebook">("player");

  let player = $state<YTPlayerInstance | null>(null);
  let loadedVideoId = "";
  let intervalId: number | undefined;

  const SPEED_OPTIONS = [1, 1.25, 1.5, 2];

  let activeTrack = $derived(
    wiraTunesStore.playlist[wiraTunesStore.currentIndex] ??
      wiraTunesStore.playlist[0],
  );

  onMount(() => {
    const ytWin = window as YouTubeWindow;

    if (!ytWin.YT) {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName("script")[0];
        firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
      }

      const prevCallback = ytWin.onYouTubeIframeAPIReady;
      ytWin.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };
    } else {
      initPlayer();
    }

    return () => {
      player?.destroy();
      if (intervalId !== undefined) clearInterval(intervalId);
    };
  });

  function initPlayer() {
    const ytWin = window as YouTubeWindow;
    if (!ytWin.YT?.Player || !activeTrack) return;

    loadedVideoId = activeTrack.id;

    player = new ytWin.YT.Player(`youtube-player-${windowId}`, {
      height: "1",
      width: "1",
      videoId: activeTrack.id,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        playsinline: 1,
      },
      events: {
        onReady: onPlayerReady,
        onStateChange: onPlayerStateChange,
      },
    });
  }

  function syncTitleFromPlayer() {
    if (!player?.getVideoData) return;
    const data = player.getVideoData();
    const ytTitle = data?.title?.trim();
    const current = wiraTunesStore.playlist[wiraTunesStore.currentIndex];
    if (ytTitle && current && current.title.startsWith("YouTube Audio (")) {
      updateTrackTitle(wiraTunesStore.currentIndex, ytTitle);
    }
  }

  function onPlayerReady(event: { target: YTPlayerInstance }) {
    event.target.setVolume(wiraTunesStore.volume);
    event.target.setPlaybackRate(wiraTunesStore.playbackRate);

    intervalId = window.setInterval(() => {
      if (player && wiraTunesStore.isPlaying) {
        wiraTunesStore.currentTime = player.getCurrentTime() || 0;
        wiraTunesStore.duration = player.getDuration() || 0;
      }
    }, 500);
  }

  function onPlayerStateChange(event: { data: number }) {
    if (event.data === 1) {
      wiraTunesStore.isPlaying = true;
      player?.setPlaybackRate(wiraTunesStore.playbackRate);
      syncTitleFromPlayer();
    } else if (event.data === 2) {
      wiraTunesStore.isPlaying = false;
    } else if (event.data === 0) {
      playNext();
    }
  }

  $effect(() => {
    const track = wiraTunesStore.playlist[wiraTunesStore.currentIndex];
    if (player && track && track.id !== loadedVideoId) {
      loadedVideoId = track.id;
      wiraTunesStore.currentTime = 0;
      player.loadVideoById(track.id);
      player.setPlaybackRate(wiraTunesStore.playbackRate);
      wiraTunesStore.isPlaying = true;
    }
  });

  function handlePlayPause() {
    if (!player) return;
    if (wiraTunesStore.isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }

  function handleSkipSeconds(delta: number) {
    if (!player) return;
    const maxDur = wiraTunesStore.duration || player.getDuration() || 0;
    const nextTime = Math.max(
      0,
      Math.min(maxDur || Infinity, (player.getCurrentTime() || 0) + delta),
    );
    player.seekTo(nextTime, true);
    wiraTunesStore.currentTime = nextTime;
  }

  function handleCycleSpeed() {
    const idx = SPEED_OPTIONS.indexOf(wiraTunesStore.playbackRate);
    const nextRate = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    wiraTunesStore.playbackRate = nextRate;
    player?.setPlaybackRate(nextRate);
  }

  function handleSelectTrack(index: number) {
    wiraTunesStore.currentIndex = index;
  }

  function handleVolumeChange(e: Event) {
    const val = Number((e.target as HTMLInputElement).value);
    wiraTunesStore.volume = val;
    player?.setVolume(val);
  }

  function handleSeek(e: Event) {
    if (!player) return;
    const val = Number((e.target as HTMLInputElement).value);
    player.seekTo(val, true);
    wiraTunesStore.currentTime = val;
  }

  async function handleAddTrack(e: Event) {
    e.preventDefault();
    if (!inputUrl.trim() || isAdding) return;

    isAdding = true;
    statusFeedback = null;
    const res = await addYouTubeTrack(inputUrl, customTitle);
    isAdding = false;

    statusFeedback = { type: res.ok ? "ok" : "err", text: res.message };
    if (res.ok) {
      inputUrl = "";
      customTitle = "";
    }
  }

  function formatTime(seconds: number) {
    const safe = Math.max(0, Math.floor(seconds));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const s = (safe % 60).toString().padStart(2, "0");
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  }
</script>

<div
  data-app-id={appId}
  data-testid="wira-tunes-app"
  class="@container relative flex flex-col h-full min-h-0 bg-[#ECE9D8] text-[#0F2442] font-mono select-none overflow-hidden"
>
  <!-- Kontainer Tersembunyi untuk Iframe YouTube -->
  <div
    class="absolute opacity-0 pointer-events-none"
    id="youtube-player-{windowId}"
  ></div>

  <!-- Top Retro XP Menu Bar -->
  <div
    class="shrink-0 px-2.5 py-1.5 bg-gradient-to-r from-[#0A246A] via-[#245EDC] to-[#3B82F6] text-white flex flex-wrap items-center justify-between gap-1.5 border-b-2 border-[#003399]"
  >
    <div class="flex items-center gap-2 min-w-0">
      <span
        class="shrink-0 px-1.5 py-0.5 bg-[#FFD54F] text-[#0A246A] font-black text-[10px] border border-[#0A246A] shadow-[1px_1px_0_#000]"
      >
        WIRATUNES XP
      </span>
      <span
        class="text-[11px] font-bold tracking-wide text-blue-100 truncate hidden @md:inline"
      >
        {localeStore.t.wiraTunes.subtitle}
      </span>
    </div>

    <div class="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onclick={() => (activeView = "player")}
        class="px-2 py-0.5 text-[10px] font-bold whitespace-nowrap border cursor-pointer transition-colors {activeView ===
        'player'
          ? 'bg-white text-[#0A246A] border-white shadow-[1px_1px_0_#001B5E]'
          : 'bg-[#1D4ED8] text-white border-blue-300 hover:bg-[#2563EB]'}"
      >
        <span class="inline-flex items-center gap-1"><XpIcon name="music-note-beamed" size={10} /> {localeStore.t.wiraTunes.deckTab(wiraTunesStore.playlist.length)}</span>
      </button>
      <button
        type="button"
        onclick={() => (activeView = "guidebook")}
        class="px-2 py-0.5 text-[10px] font-bold uppercase whitespace-nowrap border cursor-pointer transition-colors {activeView ===
        'guidebook'
          ? 'bg-[#FFE082] text-[#0A246A] border-[#FFE082] shadow-[1px_1px_0_#001B5E]'
          : 'bg-[#1D4ED8] text-white border-blue-300 hover:bg-[#2563EB]'}"
      >
        <span class="inline-flex items-center gap-1"><XpIcon name="book" size={10} /> {localeStore.t.wiraTunes.guidebook}</span>
      </button>
    </div>
  </div>

  {#if activeView === "guidebook"}
    <!-- Halaman Guidebook -->
    <div
      class="flex-1 min-h-0 overflow-y-auto p-2.5 @sm:p-3 space-y-2.5 @sm:space-y-3 bg-[#F4F7FC] text-[11px] leading-relaxed"
    >
      <div
        class="p-2.5 @sm:p-3 bg-white border-2 border-[#7F9DB9] shadow-[2px_2px_0_#B8C9E0]"
      >
        <h2
          class="text-xs font-black text-[#0A246A] uppercase tracking-wider mb-1"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="headphones" size={12} /> {localeStore.t.wiraTunes.whatIsTitle}</span>
        </h2>
        <p class="text-slate-700">
          {localeStore.t.wiraTunes.audioOnlyDesc}
        </p>
      </div>

      <div
        class="p-2.5 @sm:p-3 bg-white border-2 border-[#7F9DB9] shadow-[2px_2px_0_#B8C9E0] space-y-1.5"
      >
        <h3 class="text-xs font-black text-[#0A246A] uppercase tracking-wider">
          <span class="inline-flex items-center gap-1"><XpIcon name="gamepad" size={12} /> {localeStore.t.wiraTunes.deckControlsTitle}</span>
        </h3>
        <ul class="list-disc pl-4 space-y-1 text-slate-700">
          <li>
            <strong>{localeStore.t.wiraTunes.guideControlAddLabel}</strong>
            {localeStore.t.wiraTunes.guideControlAddDesc}
          </li>
          <li>
            <strong>{localeStore.t.wiraTunes.guideControlNavLabel}</strong>
            {localeStore.t.wiraTunes.guideControlNavDesc}
          </li>
          <li>
            <strong>{localeStore.t.wiraTunes.guideControlPlaylistLabel}</strong>
            {localeStore.t.wiraTunes.guideControlPlaylistDesc}
          </li>
        </ul>
      </div>

      <div
        class="p-2.5 @sm:p-3 bg-[#E8F1FF] border-2 border-[#3B82F6] text-[#0F2442] space-y-1"
      >
        <h3 class="text-xs font-black text-[#0A246A] uppercase tracking-wider">
          <span class="inline-flex items-center gap-1"><XpIcon name="scales" size={12} /> {localeStore.t.wiraTunes.copyrightTitle}</span>
        </h3>
        <p class="text-[10.5px] text-slate-700">
          {localeStore.t.wiraTunes.copyrightDesc}
          {localeStore.t.wiraTunes.copyrightWatchHint}
        </p>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          onclick={() => (activeView = "player")}
          class="px-3 py-1.5 bg-[#245EDC] hover:bg-[#1D4ED8] text-white font-bold text-xs border border-[#0A246A] shadow-[2px_2px_0_#0A246A] cursor-pointer"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="arrow-left" size={10} /></span> {localeStore.t.wiraTunes.backToPlayer}
        </button>
      </div>
    </div>
  {:else}
    <div class="flex-1 min-h-0 flex flex-col overflow-y-auto">
    <!-- Layar LCD Pixel Retro (Nuansa Biru Langit Klasik) -->
    <div class="shrink-0 p-2 @sm:p-2.5 bg-[#D6E6FA] border-b-2 border-[#7F9DB9]">
      <div
        class="p-2 @sm:p-2.5 bg-[#0C2340] text-[#E0F2FE] border-2 border-[#3B82F6] shadow-[inset_0_0_12px_rgba(56,189,248,0.25)]"
      >
        <!-- Baris Info Judul & Link Sumber Asli -->
        <div class="flex items-center justify-between gap-2 mb-1 min-w-0">
          <div class="min-w-0 flex-1 text-[11px] font-bold text-[#7DD3FC] truncate">
            <span class="inline-flex items-center gap-1"><XpIcon name="play" size={10} /></span> [{wiraTunesStore.currentIndex + 1}/{wiraTunesStore.playlist
              .length}]
            {activeTrack?.title ?? localeStore.t.wiraTunes.loadingTrack}
          </div>
          {#if activeTrack}
            <a
              href="https://www.youtube.com/watch?v={activeTrack.id}"
              target="_blank"
              rel="noopener noreferrer"
              title={localeStore.t.wiraTunes.watchOnYouTube}
              class="shrink-0 px-1.5 py-0.5 text-[9px] font-bold whitespace-nowrap bg-[#1E3A8A] hover:bg-[#2563EB] text-[#BAE6FD] border border-[#38BDF8]"
            >
              <span class="hidden @sm:inline">{localeStore.t.wiraTunes.watchOnYouTube}</span><span class="@sm:hidden">YT</span> <span class="inline-flex items-center gap-1"><XpIcon name="arrow-up-right" size={8} /></span>
            </a>
          {/if}
        </div>

        <!-- Timer Digital + Visualizer Pixel -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-baseline gap-1.5 @sm:gap-2 min-w-0">
            <span
              class="text-xl @xs:text-2xl @sm:text-3xl font-black tracking-tight text-[#38BDF8] tabular-nums"
            >
              {formatTime(wiraTunesStore.currentTime)}
            </span>
            <span class="text-[10px] text-sky-300/80 tabular-nums whitespace-nowrap">
              / {formatTime(wiraTunesStore.duration)}
            </span>
          </div>

          <!-- Visualizer Bar Pixel Biru-Cyan -->
          <div class="flex items-end gap-[2px] @sm:gap-[3px] h-5 @sm:h-6 shrink-0">
            {#each Array(10) as _, i}
              <div
                class="w-1 @sm:w-1.5 transition-all duration-150 {i % 2 === 0
                  ? 'bg-[#38BDF8]'
                  : 'bg-[#FACC15]'}"
                style="height: {wiraTunesStore.isPlaying
                  ? 22 + ((i * 29 + 30) % 78)
                  : 14}%"
              ></div>
            {/each}
          </div>
        </div>

        <!-- Seek Bar -->
        <input
          type="range"
          min="0"
          max={wiraTunesStore.duration || 100}
          value={wiraTunesStore.currentTime}
          oninput={handleSeek}
          aria-label={localeStore.t.wiraTunes.seekAriaLabel}
          class="w-full mt-2 h-1.5 bg-[#1E3A8A] accent-[#38BDF8] cursor-pointer"
        />
      </div>
    </div>

    <!-- Kontrol Transport Responsif -->
    <div
      class="shrink-0 flex flex-wrap items-center justify-between gap-1.5 px-2 @sm:px-2.5 py-2 bg-[#ECE9D8] border-b-2 border-[#ACA899]"
    >
      <div class="flex flex-wrap items-center gap-1 @sm:gap-1.5">
        <button
          type="button"
          onclick={playPrev}
          title={localeStore.t.wiraTunes.prevTrack}
          class="px-2 py-1 text-xs font-bold bg-white hover:bg-blue-50 text-[#0A246A] border border-[#7F9DB9] shadow-[1px_1px_0_#7F9DB9] active:translate-y-px cursor-pointer"
        >
            <span class="inline-flex items-center gap-1"><XpIcon name="skip-backward-fill" size={10} /></span>
        </button>
        <button
          type="button"
          onclick={() => handleSkipSeconds(-15)}
          title={localeStore.t.wiraTunes.rewind15s}
          class="px-1.5 @sm:px-2 py-1 text-[10px] font-bold bg-white hover:bg-blue-50 text-[#0A246A] border border-[#7F9DB9] shadow-[1px_1px_0_#7F9DB9] active:translate-y-px cursor-pointer"
        >
          -15s
        </button>
        <button
          type="button"
          onclick={handlePlayPause}
          class="px-2.5 @sm:px-3 py-1 text-xs font-black uppercase whitespace-nowrap bg-[#245EDC] hover:bg-[#1D4ED8] text-white border border-[#0A246A] shadow-[1px_1px_0_#0A246A] active:translate-y-px cursor-pointer"
        >
          {#if wiraTunesStore.isPlaying}
            <span class="inline-flex items-center gap-1"><XpIcon name="pause-fill" size={10} /> {localeStore.t.wiraTunes.pause}</span>
          {:else}
            <span class="inline-flex items-center gap-1"><XpIcon name="play-fill" size={10} /> {localeStore.t.wiraTunes.play}</span>
          {/if}
        </button>
        <button
          type="button"
          onclick={() => handleSkipSeconds(15)}
          title={localeStore.t.wiraTunes.forward15s}
          class="px-1.5 @sm:px-2 py-1 text-[10px] font-bold bg-white hover:bg-blue-50 text-[#0A246A] border border-[#7F9DB9] shadow-[1px_1px_0_#7F9DB9] active:translate-y-px cursor-pointer"
        >
          +15s
        </button>
        <button
          type="button"
          onclick={playNext}
          title={localeStore.t.wiraTunes.nextTrack}
          class="px-2 py-1 text-xs font-bold bg-white hover:bg-blue-50 text-[#0A246A] border border-[#7F9DB9] shadow-[1px_1px_0_#7F9DB9] active:translate-y-px cursor-pointer"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="skip-forward-fill" size={10} /></span>
        </button>

        <!-- Tombol Speed (1x -> 1.25x -> 1.5x -> 2x) -->
        <button
          type="button"
          onclick={handleCycleSpeed}
          title={localeStore.t.wiraTunes.cycleSpeedTitle}
          class="px-2 py-1 text-[10px] font-black whitespace-nowrap bg-[#FFF8DC] hover:bg-[#FEF08A] text-[#0A246A] border border-[#CA8A04] shadow-[1px_1px_0_#CA8A04] active:translate-y-px cursor-pointer"
        >
          <span class="inline-flex items-center gap-1"><XpIcon name="lightning-fill" size={10} /></span> {wiraTunesStore.playbackRate}x
        </button>
      </div>

      <!-- Volume -->
      <div class="ml-auto flex items-center gap-1.5 shrink-0">
        <span class="text-[10px] font-bold text-[#0A246A]">{localeStore.t.wiraTunes.volShort}</span>
        <input
          type="range"
          min="0"
          max="100"
          value={wiraTunesStore.volume}
          oninput={handleVolumeChange}
          aria-label={localeStore.t.wiraTunes.volumeAriaLabel}
          class="w-16 @sm:w-20 @md:w-24 h-1.5 bg-blue-200 accent-[#245EDC] cursor-pointer"
        />
      </div>
    </div>

    <!-- Toolbar Manajemen Playlist -->
    <div
      class="shrink-0 px-2.5 py-1 bg-[#E1E8F5] border-b border-[#B8C9E0] flex flex-wrap items-center justify-between gap-1 text-[10px]"
    >
      <span class="font-bold text-[#0A246A]"
        >{localeStore.t.wiraTunes.playlistCount(wiraTunesStore.playlist.length)}</span
      >
      <button
        type="button"
        onclick={resetDefaultPlaylist}
        class="px-1.5 py-0.5 whitespace-nowrap bg-white hover:bg-blue-50 text-[#0A246A] border border-[#7F9DB9] font-bold cursor-pointer"
      >
        <span class="inline-flex items-center gap-1"><XpIcon name="arrow-clockwise" size={10} /></span> {localeStore.t.wiraTunes.resetDefault}
      </button>
    </div>

    <!-- Daftar Playlist Scrollable & Responsif -->
    <div
      class="flex-1 min-h-[96px] overflow-y-auto bg-white p-1.5 space-y-1 text-[11px]"
    >
      {#each wiraTunesStore.playlist as track, index (`${track.id}-${index}`)}
        <div
          class="flex items-center gap-1.5 px-2 py-1.5 border transition-colors min-w-0 {index ===
          wiraTunesStore.currentIndex
            ? 'bg-[#DCEBFF] border-[#245EDC] text-[#0A246A] font-bold'
            : 'bg-[#F8FAFC] border-slate-200 text-slate-800 hover:bg-[#EFF6FF]'}"
        >
          <button
            type="button"
            onclick={() => handleSelectTrack(index)}
            class="flex-1 min-w-0 text-left flex items-center gap-1.5 cursor-pointer"
          >
            <span class="shrink-0 inline-flex items-center gap-1 text-[10px] font-black text-[#245EDC]">
              {#if index === wiraTunesStore.currentIndex}
                {#if wiraTunesStore.isPlaying}
                  <span class="inline-flex items-center gap-1"><XpIcon name="speaker" size={10} /></span>
                {:else}
                  <span class="inline-flex items-center gap-1"><XpIcon name="pause" size={10} /></span>
                {/if}
              {:else}
                {index + 1}.
              {/if}
            </span>
            <span class="truncate">{track.title}</span>
          </button>

          <!-- Link ke Video YouTube Asli -->
          <a
            href="https://www.youtube.com/watch?v={track.id}"
            target="_blank"
            rel="noopener noreferrer"
            title={localeStore.t.wiraTunes.watchOriginalTitle}
            class="shrink-0 px-1.5 py-0.5 text-[9px] font-bold whitespace-nowrap bg-white hover:bg-blue-100 text-[#245EDC] border border-[#93C5FD]"
          >
            YT <span class="inline-flex items-center gap-1"><XpIcon name="arrow-up-right" size={8} /></span>
          </a>

          <!-- Hapus Item -->
          {#if wiraTunesStore.playlist.length > 1}
            <button
              type="button"
              onclick={() => removeTrack(index)}
              title={localeStore.t.wiraTunes.removeTrackTitle}
              class="shrink-0 px-1.5 py-0.5 text-[10px] font-bold bg-red-50 hover:bg-red-500 text-red-600 hover:text-white border border-red-300 cursor-pointer"
            >
              <span class="inline-flex items-center gap-1"><XpIcon name="x" size={10} /></span>
            </button>
          {/if}
        </div>
      {/each}
    </div>

    <!-- Form Tambah Link YouTube + Note Hak Cipta -->
    <div
      class="shrink-0 p-2 bg-[#E3ECF8] border-t-2 border-[#7F9DB9] space-y-1.5"
    >
      {#if statusFeedback}
        <div
          class="px-2 py-0.5 text-[10px] font-bold border {statusFeedback.type ===
          'ok'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
            : 'bg-red-50 text-red-700 border-red-400'}"
        >
          {statusFeedback.text}
        </div>
      {/if}

      <form onsubmit={handleAddTrack} class="flex flex-col @sm:flex-row gap-1.5">
        <input
          type="text"
          bind:value={inputUrl}
          placeholder={localeStore.t.wiraTunes.urlPlaceholder}
          class="flex-1 min-w-0 bg-white text-[#0F2442] text-[11px] px-2 py-1 border border-[#7F9DB9] focus:outline-none focus:border-[#245EDC]"
        />
        <input
          type="text"
          bind:value={customTitle}
          placeholder={localeStore.t.wiraTunes.customTitlePlaceholder}
          class="@sm:w-36 min-w-0 bg-white text-[#0F2442] text-[11px] px-2 py-1 border border-[#7F9DB9] focus:outline-none focus:border-[#245EDC]"
        />
        <button
          type="submit"
          disabled={isAdding}
          class="px-3 py-1 text-[11px] font-black whitespace-nowrap bg-[#245EDC] hover:bg-[#1D4ED8] disabled:opacity-60 text-white border border-[#0A246A] shadow-[1px_1px_0_#0A246A] cursor-pointer"
        >
          {isAdding ? localeStore.t.wiraTunes.adding : localeStore.t.wiraTunes.addButton}
        </button>
      </form>

      <div
        class="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[9.5px] text-slate-600"
      >
        <span class="inline-flex items-center gap-1"
          ><XpIcon name="info" size={10} /> {localeStore.t.wiraTunes.embedDisclaimer}</span
        >
        {#if activeTrack}
          <a
            href="https://www.youtube.com/watch?v={activeTrack.id}"
            target="_blank"
            rel="noopener noreferrer"
            class="font-bold text-[#1D4ED8] underline hover:text-[#0A246A] whitespace-nowrap"
          >
            {localeStore.t.wiraTunes.clickToWatchVideo} <span class="inline-flex items-center gap-1"><XpIcon name="arrow-up-right" size={8} /></span>
          </a>
        {/if}
      </div>
    </div>
    </div>
  {/if}
</div>
