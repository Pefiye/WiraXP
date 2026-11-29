<script lang="ts">
	import { windowManager } from '$lib/stores/windowManager.svelte';

	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId, appId }: Props = $props();

	function dismiss() {
		windowManager.closeWindow(windowId);
	}
</script>

<div class="flex flex-col gap-4 text-sm text-neutral-900">
	<div class="font-semibold text-xl text-neutral-900">Welcome to wiraxp</div>

	<p class="text-neutral-700 leading-relaxed">
		wiraxp is a desktop operating system simulator that runs in your browser. Open programs
		from the desktop or the Start menu to use them, just like a real PC. Each app runs in its
		own window that you can move, resize, minimize, and restore.
	</p>

	<p class="text-neutral-700 leading-relaxed">
		Try opening <strong>SystemInfo.exe</strong>, <strong>Notepad.exe</strong>, or
		<strong>LogicLab.exe</strong> to get started.
	</p>

	<div class="flex flex-col gap-2 border-t border-[#ACA899] pt-2">
		<button
			type="button"
			onclick={dismiss}
			class="xp-btn px-3 py-1 text-xs w-fit cursor-pointer text-neutral-900"
		>
			Got it
		</button>
	</div>
</div>
