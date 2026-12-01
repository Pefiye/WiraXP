<script lang="ts">
	import { systemState } from '$lib/stores/systemState.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { getPlayerName, setPlayerName } from '$lib/utils/playerIdentity';

	let userName = $state(getPlayerName());
	let draftName = $state('');
	const needsCustomName = $derived(
		userName.trim() === '' || userName.trim().toUpperCase().startsWith('GUEST-')
	);
	let isEditingName = $state(false);
	let nameInput = $state<HTMLInputElement>();

	$effect(() => {
		if (isEditingName && nameInput) {
			nameInput.focus();
		}
	});

	$effect(() => {
		if (!isEditingName) {
			userName = getPlayerName();
		}
	});

	function saveUserName(next: string) {
		const trimmed = next.trim();
		if (!trimmed || trimmed.toUpperCase().startsWith('GUEST-')) {
			isEditingName = false;
			return;
		}
		userName = setPlayerName(trimmed);
		isEditingName = false;
	}

	function handleTileClick() {
		if (isEditingName) return;
		if (needsCustomName) {
			draftName = '';
			isEditingName = true;
			return;
		}
		systemState.unlock();
	}
</script>

<div
	data-testid="lock-screen"
	class="h-screen w-screen flex flex-col select-none overflow-hidden text-white font-sans"
>
	<!-- Top XP Welcome Header Bar -->
	<header
		class="h-20 sm:h-24 shrink-0 bg-gradient-to-b from-[#002a7a] to-[#003399] relative flex items-center px-6 sm:px-10"
	>
		<div
			class="absolute bottom-0 inset-x-0 h-[2px]"
			style="background: linear-gradient(90deg, rgba(255,255,255,0) 0%, #80a8f0 25%, #f59238 50%, #80a8f0 75%, rgba(255,255,255,0) 100%);"
		></div>
	</header>

	<!-- Main XP Welcome Center Area -->
	<main
		class="flex-1 relative flex items-center justify-center px-6 sm:px-12 overflow-hidden"
		style="background: radial-gradient(circle at 18% 20%, rgba(164, 198, 255, 0.55) 0%, rgba(90, 126, 220, 0) 48%), linear-gradient(180deg, #5a7edc 0%, #4c6fd1 100%);"
	>
		<div
			class="w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0"
		>
			<!-- Left Column: Wira XP Branding & Prompt -->
			<div
				class="md:w-1/2 md:pr-12 flex flex-col items-center md:items-end text-center md:text-right gap-2.5"
			>
				<div class="flex items-center gap-3.5">
					<!-- Classic 4-pane XP-style Flag Emblem -->
					<svg
						viewBox="2 7 40 34"
						fill="none"
						aria-hidden="true"
						class="h-11 sm:h-[52px] w-auto drop-shadow-md shrink-0"
					>
						<path
							d="M6 10C11 7 17 7 22 10L20 22C15 19 10 19 4 22L6 10Z"
							fill="#f25022"
						/>
						<path
							d="M25 11C30 14 36 14 42 11L40 23C34 26 29 26 23 23L25 11Z"
							fill="#7fba00"
						/>
						<path
							d="M4 25C10 22 15 22 20 25L18 37C13 34 8 34 2 37L4 25Z"
							fill="#00a4ef"
						/>
						<path
							d="M23 26C28 29 34 29 40 26L38 38C32 41 27 41 21 38L23 26Z"
							fill="#ffb900"
						/>
					</svg>

					<div class="flex flex-col items-start leading-none">
						<span
							class="text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#cfe0ff] font-medium"
						>
							Wldnz|Pefiye
						</span>
						<div class="flex items-start gap-0.5 mt-0.5">
							<span class="text-3xl sm:text-4xl font-bold tracking-tight drop-shadow-sm">
								Wira
							</span>
							<span class="text-lg sm:text-xl font-bold text-[#ff8a2b] -mt-0.5 drop-shadow-sm">
								XP
							</span>
						</div>
					</div>
				</div>

				<p class="text-xs sm:text-[13px] tracking-wide text-[#dce8ff] font-normal drop-shadow-sm">
					{localeStore.t.os.interactiveDesktop}
				</p>
			</div>

			<!-- Vertical Divider -->
			<div
				class="hidden md:block w-[1px] h-64 shrink-0"
				style="background: linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%);"
			></div>

			<!-- Right Column: Single User Account Tile -->
			<div class="md:w-1/2 md:pl-12 flex flex-col items-center md:items-start justify-center gap-2">
				<button
					type="button"
					data-testid="lock-user-tile"
					onclick={handleTileClick}
					class="group flex items-center gap-4 p-3 pr-8 rounded-lg bg-[#1c44a3]/35 hover:bg-[#163a91]/75 border border-transparent hover:border-[#ffd966]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd966] transition-colors cursor-pointer text-left shadow-sm"
				>
					{#if needsCustomName}
						<div
							class="w-16 h-16 rounded-md border-2 border-white/85 group-hover:border-[#ffd966] bg-gradient-to-br from-[#6ee7b7] via-[#10b981] to-[#047857] shadow-md flex items-center justify-center shrink-0 overflow-hidden"
						>
							<svg
								width="34"
								height="34"
								viewBox="0 0 24 24"
								fill="none"
								stroke="#ffffff"
								stroke-width="2.4"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
								<circle cx="9" cy="7" r="4" />
								<line x1="19" y1="8" x2="19" y2="14" />
								<line x1="22" y1="11" x2="16" y2="11" />
							</svg>
						</div>
					{:else}
						<div
							class="w-16 h-16 rounded-md border-2 border-white/85 group-hover:border-[#ffd966] bg-gradient-to-br from-[#9cc1ff] via-[#5185e8] to-[#2752b0] shadow-md flex items-center justify-center shrink-0 overflow-hidden"
						>
							<svg
								width="40"
								height="40"
								viewBox="0 0 40 40"
								fill="none"
								aria-hidden="true"
							>
								<circle cx="20" cy="14" r="7" fill="#ffffff" fill-opacity="0.92" />
								<path
									d="M8 34C8 27.3726 13.3726 22 20 22C26.6274 22 32 27.3726 32 34V36H8V34Z"
									fill="#ffffff"
									fill-opacity="0.92"
								/>
							</svg>
						</div>
					{/if}

					<div class="flex flex-col">
						{#if isEditingName}
							<input
								bind:value={draftName}
								bind:this={nameInput}
								data-testid="lock-new-user-input"
								class="text-xl font-normal tracking-wide text-white bg-transparent border-b border-[#ffd966] focus-visible:outline-none w-full min-w-[140px] placeholder-[#cde0ff]/60"
								placeholder={localeStore.t.os.typeUsername}
								maxlength={24}
								autocomplete="off"
								onclick={(e) => e.stopPropagation()}
								onmousedown={(e) => e.stopPropagation()}
								onblur={() => saveUserName(draftName)}
								onkeydown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										saveUserName(draftName);
									} else if (e.key === 'Escape') {
										e.preventDefault();
										isEditingName = false;
									}
								}}
							/>
						{:else}
							<span
								data-testid="lock-user-name"
								class="text-xl font-normal tracking-wide text-white drop-shadow-sm"
							>
								{needsCustomName ? localeStore.t.os.createNewUser : userName}
							</span>
						{/if}
						<span class="text-xs text-[#cde0ff] group-hover:text-white">
							{#if isEditingName}
								{localeStore.t.os.typeUsername}
							{:else if needsCustomName}
								{localeStore.t.os.createNewUserHint}
							{:else}
								{localeStore.t.os.clickToLogOn}
							{/if}
						</span>
						<span class="hidden">Wira</span>
					</div>
				</button>
			</div>
		</div>
	</main>

	<!-- Bottom XP Welcome Footer Bar -->
	<footer
		class="h-20 sm:h-24 shrink-0 bg-gradient-to-b from-[#003399] to-[#002673] relative flex items-center justify-between px-6 sm:px-10"
	>
		<div
			class="absolute top-0 inset-x-0 h-[2px]"
			style="background: linear-gradient(90deg, rgba(255,255,255,0) 0%, #80a8f0 25%, #f59238 50%, #80a8f0 75%, rgba(255,255,255,0) 100%);"
		></div>

		<p class="hidden sm:block text-xs text-[#b8d0fa] text-right max-w-xs">
			{localeStore.t.os.lockPrompt}
		</p>
	</footer>
</div>