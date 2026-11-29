<script lang="ts">
	import type { ContextMenuItem, WorkspaceBounds } from '$lib/types/os';
	import { clampContextMenuPosition } from '$lib/utils/geometry';

	interface Props {
		x: number;
		y: number;
		workspaceBounds: WorkspaceBounds;
		items: ContextMenuItem[];
		onClose: () => void;
	}

	let { x, y, workspaceBounds, items, onClose }: Props = $props();

	let menuEl: HTMLDivElement | undefined = $state();
	let menuWidth = $state(210);
	let menuHeight = $state(120);

	const clampedPos = $derived(
		clampContextMenuPosition(x, y, menuWidth, menuHeight, workspaceBounds)
	);

	$effect(() => {
		function handleOutsidePointerDown(e: PointerEvent) {
			if (menuEl && !menuEl.contains(e.target as Node)) {
				onClose();
			}
		}

		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				onClose();
			}
		}

		window.addEventListener('pointerdown', handleOutsidePointerDown, true);
		window.addEventListener('keydown', handleKeyDown);

		return () => {
			window.removeEventListener('pointerdown', handleOutsidePointerDown, true);
			window.removeEventListener('keydown', handleKeyDown);
		};
	});
</script>

<div
	bind:this={menuEl}
	bind:clientWidth={menuWidth}
	bind:clientHeight={menuHeight}
	role="menu"
	tabindex="-1"
	data-testid="desktop-context-menu"
	class="absolute z-[1200] min-w-[210px] bg-white border border-[#ACA899] shadow-[2px_2px_6px_rgba(0,0,0,0.3)] py-1 text-xs select-none text-neutral-900"
	style:left="{clampedPos.x}px"
	style:top="{clampedPos.y}px"
	onpointerdown={(e) => e.stopPropagation()}
	oncontextmenu={(e) => {
		e.preventDefault();
		e.stopPropagation();
	}}
>
	{#each items as item (item.id)}
		<button
			type="button"
			role="menuitem"
			disabled={item.disabled}
			data-testid="context-menu-item-{item.id}"
			class="w-full text-left px-4 py-1.5 hover:bg-[#316AC5] hover:text-white disabled:text-neutral-400 cursor-pointer"
			onclick={() => {
				item.action();
				onClose();
			}}
		>
			{item.label}
		</button>
		{#if item.dividerAfter}
			<div class="my-1 border-t border-[#ACA899]"></div>
		{/if}
	{/each}
</div>
