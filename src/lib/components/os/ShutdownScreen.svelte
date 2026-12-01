<script lang="ts">
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { systemState } from '$lib/stores/systemState.svelte';
</script>

<div
	data-testid="shutdown-screen"
	class="h-screen w-screen bg-[#003399] flex flex-col justify-between select-none text-white"
>
	<div class="h-16 bg-[#002266] border-b-2 border-[#5A7EDC]"></div>

	<div class="flex-1 flex items-center justify-center p-4">
		<div class="max-w-md w-full text-center flex flex-col items-center gap-5">
			<div class="flex items-center gap-3">
				<XpIcon name="windows" class="w-10 h-10 text-white drop-shadow" />
				<h1 class="text-2xl font-bold tracking-tight xp-title-text-shadow">Wira One</h1>
			</div>
			<p class="text-sm text-[#D8E4F8]">{localeStore.t.os.shutdownMessage}</p>
			<button
				type="button"
				data-testid="boot-button"
				class="xp-btn px-5 py-2 text-xs font-semibold text-neutral-900 cursor-pointer flex items-center gap-2"
				onclick={() => systemState.unlock()}
			>
				<XpIcon name="power" class="w-3.5 h-3.5 text-[#1353B9]" />
				<span>{localeStore.t.os.bootRestartBtn}</span>
			</button>
		</div>
	</div>

	<div class="h-16 bg-[#002266] border-t-2 border-[#5A7EDC]"></div>
</div>
