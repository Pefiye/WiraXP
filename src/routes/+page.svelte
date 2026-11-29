<script lang="ts">
	import { onMount } from 'svelte';
	import { getDefaultIconPositions, getRegisteredApps } from '$lib/apps/registry';
	import Desktop from '$lib/components/os/Desktop.svelte';
	import LockScreen from '$lib/components/os/LockScreen.svelte';
	import ShutdownScreen from '$lib/components/os/ShutdownScreen.svelte';
	import StartMenu from '$lib/components/os/StartMenu.svelte';
	import Taskbar from '$lib/components/os/Taskbar.svelte';
	import { systemState } from '$lib/stores/systemState.svelte';
	import { wiraSave } from '$lib/stores/wiraSave.svelte';

	onMount(() => {
		wiraSave.load(
			getRegisteredApps().map((app) => app.appId),
			getDefaultIconPositions()
		);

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

{#if systemState.powerState === 'off'}
	<ShutdownScreen />
{:else if systemState.powerState === 'locked'}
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
