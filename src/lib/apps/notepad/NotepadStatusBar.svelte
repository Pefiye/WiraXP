<script lang="ts">
	import { notepadStore } from './notepadStore.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';

	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId, appId: _appId }: Props = $props();

	const doc = $derived(notepadStore.get(windowId));
	const charCount = $derived(doc?.text.length ?? 0);
	const line = $derived(doc?.line ?? 1);
	const col = $derived(doc?.col ?? 1);
</script>

<div class="flex items-center justify-between text-xs font-mono text-neutral-700 select-none">
	<span>{localeStore.t.notepad.charCount(charCount)}</span>
	<span>{localeStore.t.notepad.cursorPos(line, col)}</span>
</div>
