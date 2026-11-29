<script lang="ts">
	import { untrack } from 'svelte';
	import { notepadStore } from './notepadStore.svelte';

	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId, appId: _appId }: Props = $props();

	$effect(() => {
		const id = windowId;
		untrack(() => notepadStore.ensure(id));
		return () => notepadStore.remove(id);
	});

	const doc = $derived(notepadStore.get(windowId));

	function syncCursor(target: HTMLTextAreaElement | null) {
		if (!target) return;
		notepadStore.updateCursor(windowId, target.selectionStart ?? 0);
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Tab') {
			e.preventDefault();
			notepadStore.insertAtCursor(windowId, '\t');
			return;
		}

		if (e.key === 'F5') {
			e.preventDefault();
			notepadStore.insertAtCursor(windowId, new Date().toLocaleString());
			return;
		}

		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
			e.preventDefault();
			notepadStore.downloadDocument(windowId);
		}
	}
</script>

{#if doc}
	<textarea
		bind:this={doc.textareaEl}
		bind:value={doc.text}
		data-testid="notepad-editor-{windowId}"
		aria-label="Notepad editor"
		spellcheck={false}
		wrap={doc.wordWrap ? 'soft' : 'off'}
		placeholder=""
		oninput={(e) => syncCursor(e.currentTarget)}
		onclick={(e) => syncCursor(e.currentTarget)}
		onkeyup={(e) => syncCursor(e.currentTarget)}
		onselect={(e) => syncCursor(e.currentTarget)}
		onkeydown={handleKeyDown}
		class="w-full h-full flex-1 resize-none border-0 bg-white p-2 font-mono text-[13px] leading-snug text-neutral-900 focus:outline-none {doc.wordWrap
			? 'whitespace-pre-wrap overflow-y-auto overflow-x-hidden'
			: 'whitespace-pre overflow-auto'}"
	></textarea>
{/if}
