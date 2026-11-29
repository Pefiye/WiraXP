<script lang="ts">
	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId, appId: _appId }: Props = $props();
</script>

<div class="text-xs font-mono text-neutral-600 select-none">
	Status: Ready (Window {windowId.slice(0, 6)})
</div>
