<script lang="ts">
	interface Props {
		name: string;
		class?: string;
		label?: string;
		size?: number;
	}

	let { name, class: className = 'w-4 h-4', label, size }: Props = $props();
	const iconUrl = $derived(`url('/icons/${name}.svg')`);
	const sizeStyle = $derived(size ? `width: ${size}px; height: ${size}px;` : undefined);
</script>

<span
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
	class="inline-block shrink-0 align-middle bg-current {className}"
	style={sizeStyle}
	style:mask-image={iconUrl}
	style:-webkit-mask-image={iconUrl}
	style:mask-repeat="no-repeat"
	style:-webkit-mask-repeat="no-repeat"
	style:mask-position="center"
	style:-webkit-mask-position="center"
	style:mask-size="contain"
	style:-webkit-mask-size="contain"
></span>
