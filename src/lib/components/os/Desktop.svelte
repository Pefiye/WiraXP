<script lang="ts">
	import { untrack } from 'svelte';
	import {
		getAppById,
		getDefaultIconPositions,
		getDesktopApps,
		getRegisteredApps
	} from '$lib/apps/registry';
	import ContextMenu from '$lib/components/os/ContextMenu.svelte';
	import DesktopIcon from '$lib/components/os/DesktopIcon.svelte';
	import Window from '$lib/components/os/Window.svelte';
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import { localeStore } from '$lib/stores/locale.svelte';
	import type { AppDefinition, ContextMenuItem, DesktopIconSize } from '$lib/types/os';
	import { clampIconPosition } from '$lib/utils/geometry';

	interface Props {
		onCloseStartMenu?: () => void;
	}

	let { onCloseStartMenu }: Props = $props();

	let desktopEl: HTMLDivElement | undefined = $state();
	let mobileNoticeDismissed = $state(false);
	const isMobileViewport = $derived(
		windowManager.workspaceBounds.width > 0 && windowManager.workspaceBounds.width < 768
	);
	let selectedIconId = $state<string | null>(null);
	let contextMenu = $state<{ x: number; y: number } | null>(null);

	const desktopApps = $derived(getDesktopApps());
	const iconSize = $derived.by((): DesktopIconSize => {
		const raw = wiraSave.getPreference<unknown>('desktopIconSize', 'medium');
		return raw === 'small' || raw === 'medium' || raw === 'large' ? raw : 'medium';
	});
	const defaultPositions = $derived(
		getDefaultIconPositions(windowManager.workspaceBounds.height, iconSize)
	);

	function setIconSize(nextSize: DesktopIconSize) {
		wiraSave.setPreference('desktopIconSize', nextSize);
		const defaults = getDefaultIconPositions(windowManager.workspaceBounds.height, nextSize);
		for (const app of getDesktopApps()) {
			const pos = wiraSave.iconPositions[app.appId] ?? defaults[app.appId];
			if (!pos) continue;
			const clamped = clampIconPosition(pos.x, pos.y, windowManager.workspaceBounds, nextSize);
			if (clamped.x !== pos.x || clamped.y !== pos.y) {
				wiraSave.setIconPosition(app.appId, clamped.x, clamped.y);
			}
		}
	}

	const contextMenuItems = $derived<ContextMenuItem[]>([
		{
			id: 'refresh-desktop',
			label: localeStore.t.os.contextMenu.refresh,
			iconName: 'arrow-clockwise',
			action: () => {
				selectedIconId = null;
				windowManager.clampAllToWorkspace();
				const defaults = getDefaultIconPositions(windowManager.workspaceBounds.height, iconSize);
				for (const app of getDesktopApps()) {
					const pos = wiraSave.iconPositions[app.appId] ?? defaults[app.appId];
					if (!pos) continue;
					const clamped = clampIconPosition(
						pos.x,
						pos.y,
						windowManager.workspaceBounds,
						iconSize
					);
					if (clamped.x !== pos.x || clamped.y !== pos.y) {
						wiraSave.setIconPosition(app.appId, clamped.x, clamped.y);
					}
				}
				wiraSave.showToast('Desktop refreshed');
			}
		},
		{
			id: 'new-empty-window',
			label: localeStore.t.os.contextMenu.newEmptyWindow,
			iconName: 'window-plus',
			dividerAfter: true,
			action: () => {
				const targetApp = getRegisteredApps()[0];
				if (targetApp) {
					windowManager.openWindow(targetApp);
				}
			}
		},
		{
			id: 'icon-size',
			label: localeStore.t.os.contextMenu.iconSize,
			iconName: 'grid',
			children: [
				{
					id: 'icon-size-small',
					label: localeStore.t.os.contextMenu.small,
					checked: iconSize === 'small',
					action: () => setIconSize('small')
				},
				{
					id: 'icon-size-medium',
					label: localeStore.t.os.contextMenu.medium,
					checked: iconSize === 'medium',
					action: () => setIconSize('medium')
				},
				{
					id: 'icon-size-large',
					label: localeStore.t.os.contextMenu.large,
					checked: iconSize === 'large',
					action: () => setIconSize('large')
				}
			]
		},
		{
			id: 'arrange-icons',
			label: localeStore.t.os.contextMenu.resetIcons,
			iconName: 'grid',
			action: () => {
				wiraSave.resetIconPositions(
					getDefaultIconPositions(windowManager.workspaceBounds.height, iconSize)
				);
			}
		},
		{
			id: 'close-all-windows',
			label: localeStore.t.os.contextMenu.closeAllWindows,
			iconName: 'window-x',
			dividerAfter: false,
			action: () => {
				windowManager.closeAllWindows();
			}
		}
	]);

	$effect(() => {
		if (!desktopEl) return;

		const updateBounds = () => {
			if (!desktopEl) return;
			const rect = desktopEl.getBoundingClientRect();
			if (rect.width > 0 && rect.height > 0) {
				windowManager.setWorkspaceBounds(rect.width, rect.height);
			}
		};

		untrack(() => updateBounds());
		const observer = new ResizeObserver(() => updateBounds());
		observer.observe(desktopEl);

		return () => observer.disconnect();
	});

	function handleWorkspacePointerDown(e: PointerEvent) {
		if (e.target !== e.currentTarget) return;
		selectedIconId = null;
		contextMenu = null;
		onCloseStartMenu?.();
	}

	function handleWorkspaceContextMenu(e: MouseEvent) {
		if (e.target !== e.currentTarget) return;
		e.preventDefault();
		onCloseStartMenu?.();
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		contextMenu = {
			x: e.clientX - rect.left,
			y: e.clientY - rect.top
		};
	}

	function handleIconLaunch(app: AppDefinition) {
		contextMenu = null;
		onCloseStartMenu?.();
		windowManager.openWindow(app);
	}
</script>

<div
	bind:this={desktopEl}
	role="presentation"
	data-testid="desktop-canvas"
	class="flex-1 relative overflow-hidden xp-wallpaper z-0"
	onpointerdown={handleWorkspacePointerDown}
	oncontextmenu={handleWorkspaceContextMenu}
>
	{#if isMobileViewport && !mobileNoticeDismissed}
		<div
			class="absolute top-2 left-2 right-2 z-[5] flex items-center justify-between gap-2 rounded border border-[#003C74] bg-[#FFFFE1]/95 px-2.5 py-1.5 text-[11px] text-[#003C74] shadow-md"
		>
			<span>
				{localeStore.current === 'id'
					? 'Mode layar kecil aktif. Untuk pengalaman terbaik, gunakan layar tablet atau desktop.'
					: 'Small-screen mode active. For the best experience, use a tablet or desktop screen.'}
			</span>
			<button
				type="button"
				onclick={() => (mobileNoticeDismissed = true)}
				class="shrink-0 rounded px-1.5 py-0.5 font-bold hover:bg-[#003C74]/10 cursor-pointer"
				aria-label="Dismiss"
			>
				×
			</button>
		</div>
	{/if}
	{#each desktopApps as app (app.appId)}
		{@const pos = wiraSave.iconPositions[app.appId] ??
			defaultPositions[app.appId] ?? { x: 16, y: 16 }}
		<DesktopIcon
			{app}
			x={pos.x}
			y={pos.y}
			size={iconSize}
			isSelected={selectedIconId === app.appId}
			workspaceBounds={windowManager.workspaceBounds}
			onSelect={(appId) => (selectedIconId = appId)}
			onLaunch={handleIconLaunch}
			onMove={(appId, nextX, nextY) => wiraSave.setIconPosition(appId, nextX, nextY)}
		/>
	{/each}

	{#each windowManager.windows as win (win.id)}
		{@const appDef = getAppById(win.appId)}
		{#if appDef}
			{@const AppComponent = appDef.component}
			{@const MenuBar = appDef.menuBarComponent}
			{@const StatusBar = appDef.statusBarComponent}

			{#snippet menuBarSnippet()}
				{#if MenuBar}
					<MenuBar windowId={win.id} appId={win.appId} {...appDef.defaultProps} />
				{/if}
			{/snippet}

			{#snippet statusBarSnippet()}
				{#if StatusBar}
					<StatusBar windowId={win.id} appId={win.appId} {...appDef.defaultProps} />
				{/if}
			{/snippet}

			<Window
				windowState={win}
				isFocused={windowManager.activeWindowId === win.id && !win.isMinimized}
				iconName={appDef.iconName}
				iconText={appDef.iconText}
				onFocus={(id) => windowManager.focusWindow(id)}
				onClose={(id) => windowManager.closeWindow(id)}
				onMinimize={(id) => windowManager.toggleMinimize(id)}
				onToggleMaximize={(id) => windowManager.toggleMaximize(id)}
				onMove={(id, x, y) => windowManager.updatePosition(id, x, y)}
				onMoveEnd={(id) => windowManager.commitPosition(id)}
				onResize={(id, bounds) => windowManager.updateBounds(id, bounds)}
				onResizeEnd={(id) => windowManager.commitBounds(id)}
				menuBar={MenuBar ? menuBarSnippet : undefined}
				statusBar={StatusBar ? statusBarSnippet : undefined}
				contentClass={appDef.contentClass}
			>
				<AppComponent windowId={win.id} appId={win.appId} {...appDef.defaultProps} />
			</Window>
		{/if}
	{/each}

	{#if contextMenu}
		<ContextMenu
			x={contextMenu.x}
			y={contextMenu.y}
			workspaceBounds={windowManager.workspaceBounds}
			items={contextMenuItems}
			onClose={() => (contextMenu = null)}
		/>
	{/if}
</div>
