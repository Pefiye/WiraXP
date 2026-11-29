<script lang="ts">
	import { systemState } from '$lib/stores/systemState.svelte';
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
				class="md:w-1/2 md:pr-12 flex flex-col items-center md:items-end text-center md:text-right gap-4"
			>
				<div class="flex items-center gap-3">
					<!-- Classic 4-pane XP-style Flag Emblem -->
					<svg
						width="48"
						height="48"
						viewBox="0 0 48 48"
						fill="none"
						aria-hidden="true"
						class="drop-shadow-md shrink-0"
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
						<span class="text-xs tracking-wider uppercase text-[#cfe0ff] font-medium">
							Wira One
						</span>
						<div class="flex items-start gap-0.5">
							<span class="text-3xl sm:text-4xl font-bold tracking-tight drop-shadow-sm">
								Wira
							</span>
							<span class="text-lg sm:text-xl font-bold text-[#ff8a2b] -mt-0.5 drop-shadow-sm">
								XP
							</span>
						</div>
					</div>
				</div>

				<p class="text-sm sm:text-base text-white/95 font-normal drop-shadow-sm">
					To begin, click your user name
				</p>
			</div>

			<!-- Vertical Divider -->
			<div
				class="hidden md:block w-[1px] h-64 shrink-0"
				style="background: linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0) 100%);"
			></div>

			<!-- Right Column: User Account Tile (No Password) -->
			<div class="md:w-1/2 md:pl-12 flex flex-col items-center md:items-start justify-center">
				<button
					type="button"
					data-testid="lock-user-tile"
					onclick={() => systemState.unlock()}
					class="group flex items-center gap-4 p-3 pr-8 rounded-lg bg-[#1c44a3]/35 hover:bg-[#163a91]/75 border border-transparent hover:border-[#ffd966]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd966] transition-colors cursor-pointer text-left shadow-sm"
				>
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

					<div class="flex flex-col">
						<span class="text-xl font-normal tracking-wide text-white drop-shadow-sm">
							Wira
						</span>
						<span class="text-xs text-[#cde0ff] group-hover:text-white">
							Click to log on
						</span>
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

		<button
			type="button"
			data-testid="lock-shutdown-button"
			onclick={() => systemState.shutdown()}
			class="flex items-center gap-2.5 px-2.5 py-1.5 rounded hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd966] cursor-pointer transition-colors"
		>
			<span
				class="w-7 h-7 rounded bg-gradient-to-b from-[#ef6443] to-[#c92f15] border border-white/80 shadow flex items-center justify-center shrink-0"
			>
				<svg
					width="16"
					height="16"
					viewBox="0 0 16 16"
					fill="none"
					aria-hidden="true"
				>
					<path
						d="M8 2.5V7.5"
						stroke="white"
						stroke-width="1.8"
						stroke-linecap="round"
					/>
					<path
						d="M4.8 4.3C3.7 5.2 3 6.5 3 8C3 10.7614 5.23858 13 8 13C10.7614 13 13 10.7614 13 8C13 6.5 12.3 5.2 11.2 4.3"
						stroke="white"
						stroke-width="1.8"
						stroke-linecap="round"
					/>
				</svg>
			</span>
			<span class="text-sm font-medium text-white">Turn off computer</span>
		</button>

		<p class="hidden sm:block text-xs text-[#b8d0fa] text-right max-w-xs">
			After you log on, you can use Wira One. No password required.
		</p>
	</footer>
</div>
