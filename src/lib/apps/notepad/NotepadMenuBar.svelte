<script lang="ts">
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { notepadStore } from './notepadStore.svelte';
	import XpIcon from '../../components/os/XpIcon.svelte';

	interface Props {
		windowId: string;
		appId: string;
	}

	type MenuKey = 'file' | 'edit' | 'format';

	interface MenuActionItem {
		label: string;
		shortcut?: string;
		checked?: boolean;
		dividerAfter?: boolean;
		action: () => void;
	}

	let { windowId, appId: _appId }: Props = $props();

	let openMenu = $state<MenuKey | null>(null);
	let menuBarEl: HTMLDivElement | undefined = $state();

	const doc = $derived(notepadStore.get(windowId));

	const menus = $derived<Record<MenuKey, { label: string; items: MenuActionItem[] }>>({
		file: {
			label: localeStore.t.notepad.fileMenu,
			items: [
				{
					label: localeStore.t.notepad.newFile,
					shortcut: 'Clear',
					action: () => notepadStore.clear(windowId)
				},
				{
					label: localeStore.t.notepad.saveAs,
					shortcut: 'Ctrl+S',
					dividerAfter: true,
					action: () => notepadStore.downloadDocument(windowId)
				},
				{
					label: localeStore.t.notepad.exit,
					action: () => windowManager.closeWindow(windowId)
				}
			]
		},
		edit: {
			label: localeStore.t.notepad.editMenu,
			items: [
				{
					label: localeStore.t.notepad.selectAll,
					shortcut: 'Ctrl+A',
					action: () => notepadStore.selectAll(windowId)
				},
				{
					label: localeStore.t.notepad.timeDate,
					shortcut: 'F5',
					dividerAfter: true,
					action: () => notepadStore.insertAtCursor(windowId, new Date().toLocaleString())
				},
				{
					label: localeStore.t.notepad.clearAll,
					action: () => notepadStore.clear(windowId)
				}
			]
		},
		format: {
			label: localeStore.t.notepad.formatMenu,
			items: [
				{
					label: localeStore.t.notepad.wordWrap,
					checked: doc?.wordWrap ?? true,
					action: () => {
						const target = notepadStore.ensure(windowId);
						target.wordWrap = !target.wordWrap;
					}
				}
			]
		}
	});

	const menuOrder: MenuKey[] = ['file', 'edit', 'format'];

	function toggleMenu(key: MenuKey) {
		openMenu = openMenu === key ? null : key;
	}

	function runItem(item: MenuActionItem) {
		openMenu = null;
		item.action();
	}

	$effect(() => {
		if (!openMenu) return;

		const handlePointerDown = (e: PointerEvent) => {
			if (menuBarEl && !menuBarEl.contains(e.target as Node)) {
				openMenu = null;
			}
		};

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				openMenu = null;
			}
		};

		window.addEventListener('pointerdown', handlePointerDown, true);
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			window.removeEventListener('pointerdown', handlePointerDown, true);
			window.removeEventListener('keydown', handleKeyDown);
		};
	});
</script>

<div
	bind:this={menuBarEl}
	class="relative z-20 flex items-center gap-0.5 text-xs text-neutral-900 select-none"
>
	{#each menuOrder as key (key)}
		{@const menu = menus[key]}
		<div class="relative">
			<button
				type="button"
				data-testid="notepad-menu-{key}-{windowId}"
				onclick={() => toggleMenu(key)}
				onmouseenter={() => {
					if (openMenu !== null) openMenu = key;
				}}
				class="px-1.5 py-0.5 cursor-default {openMenu === key
					? 'bg-[#316AC5] text-white'
					: 'hover:bg-[#316AC5] hover:text-white'}"
			>
				{menu.label}
			</button>

			{#if openMenu === key}
				<div
					role="menu"
					class="absolute left-0 top-full mt-0.5 min-w-[168px] bg-[#ECE9D8] border border-[#ACA899] shadow-[2px_2px_4px_rgba(0,0,0,0.25)] py-0.5 z-30"
				>
					{#each menu.items as item (item.label)}
						<button
							type="button"
							role="menuitem"
							onclick={() => runItem(item)}
							class="w-full flex items-center justify-between gap-4 px-2.5 py-1 text-left text-xs text-neutral-900 hover:bg-[#316AC5] hover:text-white cursor-default"
						>
							<span class="flex items-center gap-1.5">
								<span class="w-3 text-center font-bold">{#if item.checked}<XpIcon name="check-lg" class="w-3 h-3" />{/if}</span>
								<span>{item.label}</span>
							</span>
							{#if item.shortcut}
								<span class="text-[11px] opacity-75">{item.shortcut}</span>
							{/if}
						</button>
						{#if item.dividerAfter}
							<div class="my-0.5 border-t border-[#ACA899] border-b border-b-white"></div>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
	{/each}
</div>
