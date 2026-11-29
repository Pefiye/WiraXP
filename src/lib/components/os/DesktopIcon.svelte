<script lang="ts">
	import XpIcon from '$lib/components/os/XpIcon.svelte';
	import { DRAG_THRESHOLD_PX } from '$lib/constants/desktop';
	import type { AppDefinition, WorkspaceBounds } from '$lib/types/os';
	import { clampIconPosition } from '$lib/utils/geometry';

	interface Props {
		app: AppDefinition;
		x: number;
		y: number;
		isSelected: boolean;
		workspaceBounds: WorkspaceBounds;
		onSelect: (appId: string) => void;
		onLaunch: (app: AppDefinition) => void;
		onMove: (appId: string, x: number, y: number) => void;
	}

	let {
		app,
		x,
		y,
		isSelected,
		workspaceBounds,
		onSelect,
		onLaunch,
		onMove
	}: Props = $props();

	let activePointerId: number | null = null;
	let startPointerX = 0;
	let startPointerY = 0;
	let startIconX = 0;
	let startIconY = 0;
	let isDragging = $state(false);
	let dragX = $state(0);
	let dragY = $state(0);

	const displayX = $derived(isDragging ? dragX : x);
	const displayY = $derived(isDragging ? dragY : y);

	function handlePointerDown(e: PointerEvent) {
		if (e.button !== 0) return;
		e.stopPropagation();

		onSelect(app.appId);
		activePointerId = e.pointerId;
		startPointerX = e.clientX;
		startPointerY = e.clientY;
		startIconX = x;
		startIconY = y;
		isDragging = false;
		dragX = x;
		dragY = y;

		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function handlePointerMove(e: PointerEvent) {
		if (activePointerId === null || e.pointerId !== activePointerId) return;

		const dx = e.clientX - startPointerX;
		const dy = e.clientY - startPointerY;

		if (!isDragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
			isDragging = true;
		}

		if (isDragging) {
			const clamped = clampIconPosition(startIconX + dx, startIconY + dy, workspaceBounds);
			dragX = clamped.x;
			dragY = clamped.y;
		}
	}

	function handlePointerEnd(e: PointerEvent) {
		if (activePointerId === null || e.pointerId !== activePointerId) return;

		const target = e.currentTarget as HTMLElement;
		if (target.hasPointerCapture(e.pointerId)) {
			target.releasePointerCapture(e.pointerId);
		}

		const didDrag = isDragging;
		const finalX = dragX;
		const finalY = dragY;

		activePointerId = null;
		isDragging = false;

		if (didDrag) {
			onMove(app.appId, finalX, finalY);
		}
	}

	function handleDoubleClick(e: MouseEvent) {
		e.stopPropagation();
		onLaunch(app);
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			onLaunch(app);
		}
	}
</script>

<div
	role="button"
	tabindex="0"
	aria-label={app.desktopLabel}
	aria-pressed={isSelected}
	data-testid="desktop-icon-{app.appId}"
	data-x={displayX}
	data-y={displayY}
	class="absolute z-[1] w-[88px] p-1.5 rounded-[3px] flex flex-col items-center gap-1 select-none touch-none border text-center cursor-pointer transition-colors {isSelected
		? 'border-[#7DA2CE] bg-[#316AC5]/45'
		: 'border-transparent hover:border-white/35 hover:bg-white/15'}"
	style:left="{displayX}px"
	style:top="{displayY}px"
	onpointerdown={handlePointerDown}
	onpointermove={handlePointerMove}
	onpointerup={handlePointerEnd}
	onpointercancel={handlePointerEnd}
	ondblclick={handleDoubleClick}
	onkeydown={handleKeyDown}
	oncontextmenu={(e) => e.stopPropagation()}
>
	<div
		class="w-10 h-10 rounded-[6px] border border-white/75 bg-gradient-to-b from-[#FFFFFF] via-[#EBF3FD] to-[#C2D9F7] shadow-[0_2px_4px_rgba(0,0,0,0.45)] flex items-center justify-center text-[#1353B9]"
	>
		{#if app.iconName}
			<XpIcon name={app.iconName} class="w-6 h-6" />
		{:else}
			<span class="font-mono text-xs font-bold">{app.iconText}</span>
		{/if}
	</div>
	<span
		class="text-[11px] leading-tight break-all text-white px-1 rounded-[2px] {isSelected
			? 'bg-[#316AC5]'
			: 'xp-desktop-text-shadow'}"
	>
		{app.desktopLabel}
	</span>
</div>
