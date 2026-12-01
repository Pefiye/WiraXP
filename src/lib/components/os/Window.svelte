<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getAppById } from '$lib/apps/registry';
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { animationStore } from '$lib/stores/animation.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import {
		DEFAULT_MIN_WINDOW_HEIGHT,
		DEFAULT_MIN_WINDOW_WIDTH
	} from '$lib/constants/desktop';
	import { computeResizedWindowBounds } from '$lib/utils/geometry';
	import type { ResizeDirection, WindowBounds, WindowInstance } from '$lib/types/os';

	interface Props {
		windowState: WindowInstance;
		isFocused: boolean;
		iconName?: string;
		iconText?: string;
		onFocus: (id: string) => void;
		onClose: (id: string) => void;
		onMinimize: (id: string) => void;
		onToggleMaximize: (id: string) => void;
		onMove: (id: string, x: number, y: number) => void;
		onMoveEnd: (id: string) => void;
		onResize?: (id: string, bounds: WindowBounds) => void;
		onResizeEnd?: (id: string) => void;
		/** Required main app body snippet */
		children: Snippet;
		/** Optional custom menu bar snippet (e.g., File / Edit / Help) */
		menuBar?: Snippet;
		/** Optional custom bottom status bar snippet */
		statusBar?: Snippet;
		/** Optional extra wireframe title bar action buttons */
		headerActions?: Snippet;
		/** Optional Tailwind class override for the content body wrapper */
		contentClass?: string;
	}

	let {
		windowState,
		isFocused,
		iconName,
		iconText,
		onFocus,
		onClose,
		onMinimize,
		onToggleMaximize,
		onMove,
		onMoveEnd,
		onResize,
		onResizeEnd,
		children,
		menuBar,
		statusBar,
		headerActions,
		contentClass
	}: Props = $props();

	let isDragging = $state(false);
	const animationClasses = $derived.by(() => {
		if (!animationStore.effectiveAnimationsEnabled) return '';
		const classes: string[] = [];
		if (windowState.transitionState === 'opening') classes.push('xp-anim-window-opening');
		if (windowState.transitionState === 'closing') classes.push('xp-anim-window-closing');
		if (windowState.transitionState === 'minimizing') classes.push('xp-anim-window-minimizing');
		if (windowState.transitionState === 'restoring') classes.push('xp-anim-window-restoring');
		return classes.join(' ');
	});

	const app = $derived(getAppById(windowState.appId));
	const localizedTitle = $derived(
		app?.titleKey ? localeStore.t.apps[app.titleKey] : windowState.title
	);

	let activePointerId: number | null = null;
	let startPointerX = 0;
	let startPointerY = 0;
	let startWinX = 0;
	let startWinY = 0;

	const isMobile = $derived(windowManager.workspaceBounds.width < 768);
	const isFull = $derived(windowState.isMaximized || isMobile);

	function handleTitleBarPointerDown(e: PointerEvent) {
		if (e.button !== 0) return;
		if (isFull) return;
		if ((e.target as HTMLElement | null)?.closest('button')) return;

		isDragging = true;
		activePointerId = e.pointerId;
		startPointerX = e.clientX;
		startPointerY = e.clientY;
		startWinX = windowState.x;
		startWinY = windowState.y;

		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function handleTitleBarPointerMove(e: PointerEvent) {
		if (!isDragging || e.pointerId !== activePointerId) return;

		const nextX = startWinX + (e.clientX - startPointerX);
		const nextY = startWinY + (e.clientY - startPointerY);
		onMove(windowState.id, nextX, nextY);
	}

	function handleTitleBarPointerEnd(e: PointerEvent) {
		if (!isDragging || e.pointerId !== activePointerId) return;

		const target = e.currentTarget as HTMLElement;
		if (target.hasPointerCapture(e.pointerId)) {
			target.releasePointerCapture(e.pointerId);
		}

		isDragging = false;
		activePointerId = null;
		onMoveEnd(windowState.id);
	}

	function handleTitleBarDoubleClick(e: MouseEvent) {
		if ((e.target as HTMLElement | null)?.closest('button')) return;
		onToggleMaximize(windowState.id);
	}

	const RESIZE_HANDLES: ReadonlyArray<{ dir: ResizeDirection; className: string }> = [
		{ dir: 'n', className: 'top-0 left-[8px] right-[8px] h-[4px] cursor-ns-resize z-20' },
		{ dir: 's', className: 'bottom-0 left-[8px] right-[8px] h-[5px] cursor-ns-resize z-20' },
		{ dir: 'w', className: 'left-0 top-[8px] bottom-[8px] w-[5px] cursor-ew-resize z-20' },
		{ dir: 'e', className: 'right-0 top-[8px] bottom-[8px] w-[5px] cursor-ew-resize z-20' },
		{ dir: 'nw', className: 'top-0 left-0 w-[8px] h-[8px] cursor-nwse-resize z-30' },
		{ dir: 'ne', className: 'top-0 right-0 w-[8px] h-[8px] cursor-nesw-resize z-30' },
		{ dir: 'sw', className: 'bottom-0 left-0 w-[10px] h-[10px] cursor-nesw-resize z-30' },
		{ dir: 'se', className: 'bottom-0 right-0 w-[10px] h-[10px] cursor-nwse-resize z-30' }
	];

	let activeResizeDir: ResizeDirection | null = null;
	let resizePointerId: number | null = null;
	let resizeStartPointerX = 0;
	let resizeStartPointerY = 0;
	let resizeStartBounds: WindowBounds | null = null;

	function handleResizePointerDown(dir: ResizeDirection, e: PointerEvent) {
		if (e.button !== 0 || isFull) return;
		e.stopPropagation();

		activeResizeDir = dir;
		resizePointerId = e.pointerId;
		resizeStartPointerX = e.clientX;
		resizeStartPointerY = e.clientY;
		resizeStartBounds = {
			x: windowState.x,
			y: windowState.y,
			width: windowState.width,
			height: windowState.height
		};

		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function handleResizePointerMove(e: PointerEvent) {
		if (!activeResizeDir || !resizeStartBounds || e.pointerId !== resizePointerId) return;

		const deltaX = e.clientX - resizeStartPointerX;
		const deltaY = e.clientY - resizeStartPointerY;
		const minWidth = windowState.minWidth ?? app?.minWidth ?? DEFAULT_MIN_WINDOW_WIDTH;
		const minHeight = windowState.minHeight ?? app?.minHeight ?? DEFAULT_MIN_WINDOW_HEIGHT;

		const nextBounds = computeResizedWindowBounds(
			resizeStartBounds,
			activeResizeDir,
			deltaX,
			deltaY,
			minWidth,
			minHeight,
			windowManager.workspaceBounds
		);

		onResize?.(windowState.id, nextBounds);
	}

	function handleResizePointerEnd(e: PointerEvent) {
		if (!activeResizeDir || e.pointerId !== resizePointerId) return;

		const target = e.currentTarget as HTMLElement;
		if (target.hasPointerCapture(e.pointerId)) {
			target.releasePointerCapture(e.pointerId);
		}

		activeResizeDir = null;
		resizePointerId = null;
		resizeStartBounds = null;
		onResizeEnd?.(windowState.id);
	}
</script>

<div
	role="dialog"
	aria-label={windowState.title}
	inert={windowState.isMinimized}
	data-testid="window-{windowState.id}"
	data-app-id={windowState.appId}
	data-focused={isFocused}
	data-maximized={windowState.isMaximized}
	class="absolute flex flex-col overflow-hidden bg-[#ECE9D8] border {windowState.isMaximized
		? 'rounded-none'
		: 'rounded-t-[8px] rounded-b-[2px]'} {isFocused
		? 'border-[#0054E3] shadow-[inset_0_0_0_2px_#0054E3,2px_4px_12px_rgba(0,0,0,0.4)]'
		: 'border-[#7B98E0] shadow-[inset_0_0_0_2px_#7B98E0,2px_4px_12px_rgba(0,0,0,0.3)]'} {animationClasses}"
	class:hidden={windowState.isMinimized}
	style:z-index={windowState.zIndex}
	style:left={isFull ? '0px' : `${windowState.x}px`}
	style:top={isFull ? '0px' : `${windowState.y}px`}
	style:width={isFull ? '100%' : `${windowState.width}px`}
	style:height={isFull ? '100%' : `${windowState.height}px`}
	onpointerdowncapture={() => onFocus(windowState.id)}
	oncontextmenu={(e) => {
		e.preventDefault();
		e.stopPropagation();
	}}
>
	<div
		role="presentation"
		data-testid="window-titlebar-{windowState.id}"
		class="h-8 shrink-0 flex items-center justify-between gap-2 px-2 select-none touch-none {windowState.isMaximized
			? ''
			: 'cursor-move'} {isFocused
			? 'xp-titlebar-active text-white font-bold xp-title-text-shadow'
			: 'xp-titlebar-inactive text-[#D8E4F8] font-semibold'}"
		onpointerdown={handleTitleBarPointerDown}
		onpointermove={handleTitleBarPointerMove}
		onpointerup={handleTitleBarPointerEnd}
		onpointercancel={handleTitleBarPointerEnd}
		ondblclick={handleTitleBarDoubleClick}
	>
		<div class="flex items-center gap-1.5 min-w-0">
			{#if iconName}
				<span
					class="w-4 h-4 rounded-[2px] bg-white/90 text-[#0050EE] flex items-center justify-center shrink-0 shadow-xs"
				>
					<XpIcon name={iconName} class="w-3 h-3" />
				</span>
			{:else if iconText}
				<span class="font-mono text-[10px] opacity-90 shrink-0">[{iconText}]</span>
			{/if}
			<span class="text-xs truncate min-w-0">{localizedTitle}</span>
		</div>

		<div class="flex items-center gap-1 shrink-0">
			{#if headerActions}
				{@render headerActions()}
			{/if}

			<button
				type="button"
				aria-label="Minimize"
				data-testid="window-minimize-{windowState.id}"
				class="w-[21px] h-[21px] rounded-[3px] xp-caption-btn text-white flex items-center justify-center cursor-pointer"
				onpointerdown={(e) => e.stopPropagation()}
				onclick={(e) => {
					(e.currentTarget as HTMLButtonElement).blur();
					onMinimize(windowState.id);
				}}
			>
				<XpIcon name="dash-lg" class="w-3 h-3" />
			</button>

			{#if !isMobile}
				<button
					type="button"
					aria-label={windowState.isMaximized ? 'Restore' : 'Maximize'}
					data-testid="window-maximize-{windowState.id}"
					class="w-[21px] h-[21px] rounded-[3px] xp-caption-btn text-white flex items-center justify-center cursor-pointer"
					onpointerdown={(e) => e.stopPropagation()}
					onclick={() => onToggleMaximize(windowState.id)}
				>
					<XpIcon name={windowState.isMaximized ? 'copy' : 'square'} class="w-2.5 h-2.5" />
				</button>
			{/if}

			<button
				type="button"
				aria-label="Close"
				data-testid="window-close-{windowState.id}"
				class="w-[21px] h-[21px] rounded-[3px] xp-caption-close text-white flex items-center justify-center cursor-pointer"
				onpointerdown={(e) => e.stopPropagation()}
				onclick={() => onClose(windowState.id)}
			>
				<XpIcon name="x-lg" class="w-3 h-3" />
			</button>
		</div>
	</div>

	{#if menuBar}
		<div
			class="shrink-0 border-b border-[#ACA899] bg-[#ECE9D8] px-2 py-0.5 text-xs shadow-[inset_0_-1px_0_#FFFFFF]"
			data-testid="window-menubar-{windowState.id}"
		>
			{@render menuBar()}
		</div>
	{/if}

	<div
		role="presentation"
		class="flex-1 overflow-auto bg-white {contentClass ?? 'p-3'}"
		onpointerdown={(e) => e.stopPropagation()}
		data-testid="window-content-{windowState.id}"
	>
		{@render children()}
	</div>

	{#if statusBar}
		<div
			class="shrink-0 border-t border-[#ACA899] bg-[#ECE9D8] px-2 py-1 text-xs text-neutral-700 shadow-[inset_0_1px_0_#FFFFFF]"
			data-testid="window-statusbar-{windowState.id}"
		>
			{@render statusBar()}
		</div>
	{/if}

	{#if !isFull}
		{#each RESIZE_HANDLES as handle (handle.dir)}
			<div
				role="presentation"
				data-testid="window-resize-{handle.dir}-{windowState.id}"
				class="absolute select-none touch-none {handle.className}"
				onpointerdown={(e) => handleResizePointerDown(handle.dir, e)}
				onpointermove={handleResizePointerMove}
				onpointerup={handleResizePointerEnd}
				onpointercancel={handleResizePointerEnd}
			></div>
		{/each}
	{/if}
</div>
