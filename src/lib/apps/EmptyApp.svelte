<script lang="ts">
	import { wiraSave } from '$lib/stores/wiraSave.svelte';

	interface Props {
		windowId: string;
		appId: string;
		description?: string;
	}

	let { windowId, appId, description = 'Wireframe placeholder application.' }: Props = $props();

	let draftText = $state('');
	let count = $state(0);
	const prefValue = $derived(wiraSave.getPreference<boolean>('wireframeTestPref', false));

	function togglePref() {
		wiraSave.setPreference('wireframeTestPref', !prefValue);
	}
</script>

<div class="flex flex-col gap-3 text-sm text-neutral-900">
	<div class="font-mono text-xs text-neutral-600 flex flex-col gap-0.5">
		<div>App ID: {appId}</div>
		<div>Window ID: {windowId}</div>
	</div>

	{#if description}
		<p class="text-xs text-neutral-700">{description}</p>
	{/if}

	<div class="flex flex-col gap-2 border-t border-[#ACA899] pt-2">
		<input
			type="text"
			bind:value={draftText}
			placeholder="Type to test focus & minimize state..."
			data-testid="empty-app-input-{windowId}"
			class="border border-[#7F9DB9] bg-white px-2 py-1 text-xs text-neutral-900 focus:outline-none focus:border-[#003C74]"
		/>

		<div class="flex items-center gap-2">
			<button
				type="button"
				onclick={() => (count += 1)}
				data-testid="empty-app-counter-{windowId}"
				class="xp-btn px-2.5 py-1 text-xs w-fit cursor-pointer text-neutral-900"
			>
				Clicks: {count}
			</button>

			<button
				type="button"
				onclick={togglePref}
				data-testid="empty-app-pref-toggle-{windowId}"
				class="xp-btn px-2.5 py-1 text-xs w-fit cursor-pointer text-neutral-900"
			>
				Saved Custom Pref: {prefValue ? 'ON' : 'OFF'}
			</button>
		</div>
	</div>
</div>
