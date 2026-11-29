<script lang="ts">
	import XpIcon from '$lib/components/os/XpIcon.svelte';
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
	let menuWidth = $state(220);
	let menuHeight = $state(140);
	let openSubmenuId = $state<string | null>(null);
	let submenuTopOffset = $state(0);
	let submenuWidth = $state(160);
	let submenuHeight = $state(90);

	const clampedPos = $derived(
		clampContextMenuPosition(x, y, menuWidth, menuHeight, workspaceBounds)
	);

	const activeSubmenuItem = $derived(
		items.find((item) => item.id === openSubmenuId && item.children && item.children.length > 0) ??
			null
	);

	const submenuFlipLeft = $derived(
		clampedPos.x + menuWidth + submenuWidth > workspaceBounds.width &&
			clampedPos.x - submenuWidth >= 0
	);

	const submenuLeft = $derived(submenuFlipLeft ? -submenuWidth + 4 : menuWidth - 4);
	const submenuTop = $derived(
		Math.max(
			-clampedPos.y,
			Math.min(submenuTopOffset, Math.max(0, workspaceBounds.height - clampedPos.y - submenuHeight))
		)
	);

	function getEnabledButtons(): HTMLButtonElement[] {
		if (!menuEl) return [];
		return Array.from(
			menuEl.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]:not(:disabled)')
		);
	}

	function openSubmenuForItem(item: ContextMenuItem, buttonEl: HTMLElement | null) {
		if (!item.children || item.children.length === 0 || item.disabled) {
			openSubmenuId = null;
			return;
		}
		openSubmenuId = item.id;
		if (buttonEl) {
			submenuTopOffset = buttonEl.offsetTop - 2;
		}
	}

	$effect(() => {
		function handleOutsidePointerDown(e: PointerEvent) {
			if (menuEl && !menuEl.contains(e.target as Node)) {
				onClose();
			}
		}

		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				e.preventDefault();
				if (openSubmenuId) {
					openSubmenuId = null;
				} else {
					onClose();
				}
				return;
			}

			if (e.key === 'ArrowLeft' && openSubmenuId) {
				e.preventDefault();
				openSubmenuId = null;
				return;
			}

			const buttons = getEnabledButtons();
			if (buttons.length === 0) return;

			const activeIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);

			if (e.key === 'ArrowDown') {
				e.preventDefault();
				const nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % buttons.length;
				buttons[nextIndex]?.focus();
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				const prevIndex =
					activeIndex < 0 ? buttons.length - 1 : (activeIndex - 1 + buttons.length) % buttons.length;
				buttons[prevIndex]?.focus();
			} else if (e.key === 'Home') {
				e.preventDefault();
				buttons[0]?.focus();
			} else if (e.key === 'End') {
				e.preventDefault();
				buttons[buttons.length - 1]?.focus();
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

{#snippet menuItemRow(item: ContextMenuItem, isSubmenuItem: boolean)}
	{@const hasChildren = Boolean(item.children && item.children.length > 0)}
	{@const isSubmenuOpen = !isSubmenuItem && openSubmenuId === item.id}
	<button
		type="button"
		role="menuitem"
		aria-haspopup={hasChildren ? 'menu' : undefined}
		aria-expanded={hasChildren ? isSubmenuOpen : undefined}
		disabled={item.disabled}
		data-testid="context-menu-item-{item.id}"
		class="group relative z-10 w-full flex items-center gap-2 px-1 py-[5px] text-left rounded-[1px] hover:bg-[#316AC5] hover:text-white focus-visible:bg-[#316AC5] focus-visible:text-white focus-visible:outline-none disabled:text-[#9A9890] disabled:hover:bg-transparent disabled:hover:text-[#9A9890] cursor-pointer disabled:cursor-default {isSubmenuOpen
			? 'bg-[#316AC5] text-white'
			: ''}"
		onmouseenter={(e) => {
			if (!isSubmenuItem) {
				openSubmenuForItem(item, e.currentTarget);
			}
		}}
		onclick={(e) => {
			if (hasChildren) {
				openSubmenuForItem(item, e.currentTarget);
				return;
			}
			item.action?.();
			onClose();
		}}
		onkeydown={(e) => {
			if (hasChildren && e.key === 'ArrowRight') {
				e.preventDefault();
				openSubmenuForItem(item, e.currentTarget);
			}
		}}
	>
		<span
			class="w-[20px] h-[16px] flex items-center justify-center shrink-0 group-hover:text-white group-focus-visible:text-white group-disabled:text-[#B0AEA6] {isSubmenuOpen
				? 'text-white'
				: 'text-[#1B57B8]'}"
		>
			{#if item.checked}
				<XpIcon name="circle-fill" class="w-2 h-2" />
			{:else if item.iconName}
				<XpIcon name={item.iconName} class="w-3.5 h-3.5" />
			{/if}
		</span>
		<span class="flex-1 truncate pr-3">{item.label}</span>
		{#if hasChildren}
			<XpIcon
				name="caret-right-fill"
				class="w-2.5 h-2.5 mr-1 shrink-0 opacity-75 group-hover:opacity-100"
			/>
		{:else if item.shortcut}
			<span
				class="text-[11px] text-[#6E6D68] group-hover:text-white/90 group-focus-visible:text-white/90 group-disabled:text-[#B0AEA6] pr-1.5"
			>
				{item.shortcut}
			</span>
		{/if}
	</button>
	{#if item.dividerAfter}
		<div
			role="separator"
			class="relative z-10 ml-[30px] mr-1 my-[3px] border-t border-[#D4D0C8] border-b border-b-white"
		></div>
	{/if}
{/snippet}

<div
	bind:this={menuEl}
	bind:clientWidth={menuWidth}
	bind:clientHeight={menuHeight}
	role="menu"
	tabindex="-1"
	data-testid="desktop-context-menu"
	class="absolute z-[1200] min-w-[220px] bg-white border border-[#ACA899] p-[2px] shadow-[2px_3px_6px_rgba(0,0,0,0.28),inset_1px_1px_0_#ffffff] text-[12px] leading-none select-none text-[#111111]"
	style:left="{clampedPos.x}px"
	style:top="{clampedPos.y}px"
	onpointerdown={(e) => e.stopPropagation()}
	oncontextmenu={(e) => {
		e.preventDefault();
		e.stopPropagation();
	}}
>
	<div class="relative flex flex-col">
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-y-0 left-0 w-[28px] bg-gradient-to-r from-[#F6F5F0] to-[#EEEDE6] border-r border-[#DFDDD4]"
		></div>

		{#each items as item (item.id)}
			{@render menuItemRow(item, false)}
		{/each}
	</div>

	{#if activeSubmenuItem?.children}
		<div
			bind:clientWidth={submenuWidth}
			bind:clientHeight={submenuHeight}
			role="menu"
			tabindex="-1"
			data-testid="desktop-context-submenu-{activeSubmenuItem.id}"
			class="absolute z-[1210] min-w-[160px] bg-white border border-[#ACA899] p-[2px] shadow-[2px_3px_6px_rgba(0,0,0,0.28),inset_1px_1px_0_#ffffff] text-[12px] leading-none select-none text-[#111111]"
			style:left="{submenuLeft}px"
			style:top="{submenuTop}px"
		>
			<div class="relative flex flex-col">
				<div
					aria-hidden="true"
					class="pointer-events-none absolute inset-y-0 left-0 w-[28px] bg-gradient-to-r from-[#F6F5F0] to-[#EEEDE6] border-r border-[#DFDDD4]"
				></div>

				{#each activeSubmenuItem.children as child (child.id)}
					{@render menuItemRow(child, true)}
				{/each}
			</div>
		</div>
	{/if}
</div>
