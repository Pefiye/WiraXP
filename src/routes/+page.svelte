<script lang="ts">
	import { onMount } from 'svelte';
	import { getAppById, getDefaultIconPositions, getRegisteredApps } from '$lib/apps/registry';
	import Desktop from '$lib/components/os/Desktop.svelte';
	import LockScreen from '$lib/components/os/LockScreen.svelte';
	import StartMenu from '$lib/components/os/StartMenu.svelte';
	import Taskbar from '$lib/components/os/Taskbar.svelte';
	import { windowManager } from '$lib/stores/windowManager.svelte';
	import { systemState } from '$lib/stores/systemState.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';
	import { ensurePlayerName } from '$lib/utils/playerIdentity';

	onMount(() => {
		wiraSave.load(
			getRegisteredApps().map((app) => app.appId),
			getDefaultIconPositions()
		);
		ensurePlayerName();

		// Auto-open the welcome/tutorial window on first boot, or whenever user enables startup preference.
		const showWelcome = wiraSave.getPreference<boolean>(
			'showWelcomeOnStartup',
			wiraSave.getPreference<boolean>('firstBoot', true)
		);
		if (showWelcome) {
			const systemInfo = getAppById('system-info');
			if (systemInfo) {
				windowManager.openWindow(systemInfo);
			}
		}
		wiraSave.setPreference('firstBoot', false);

		const handleFlush = () => {
			wiraSave.flushNow();
		};

		const handleVisibilityChange = () => {
			if (document.visibilityState === 'hidden') {
				wiraSave.flushNow();
			}
		};

		window.addEventListener('pagehide', handleFlush);
		window.addEventListener('beforeunload', handleFlush);
		document.addEventListener('visibilitychange', handleVisibilityChange);

		return () => {
			window.removeEventListener('pagehide', handleFlush);
			window.removeEventListener('beforeunload', handleFlush);
			document.removeEventListener('visibilitychange', handleVisibilityChange);
		};
	});
</script>

<svelte:window oncontextmenu={(e) => e.preventDefault()} />

{#if systemState.powerState === 'locked'}
	<LockScreen />
{:else}
	<main class="h-screen w-screen flex flex-col overflow-hidden bg-neutral-50">
		<Desktop onCloseStartMenu={() => systemState.closeStartMenu()} />
		<Taskbar />
		{#if systemState.isStartMenuOpen}
			<StartMenu />
		{/if}
	</main>
{/if}
