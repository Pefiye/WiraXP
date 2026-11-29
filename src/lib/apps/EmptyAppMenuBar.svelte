<script lang="ts">
	interface Props {
		windowId: string;
		appId: string;
	}

	let { windowId: _windowId, appId: _appId }: Props = $props();
</script>

<div class="flex items-center gap-1 text-xs text-neutral-900 select-none">
	<span class="px-1.5 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-default">File</span>
	<span class="px-1.5 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-default">Edit</span>
	<span class="px-1.5 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-default">View</span>
	<span class="px-1.5 py-0.5 hover:bg-[#316AC5] hover:text-white cursor-default">Help</span>
</div>
