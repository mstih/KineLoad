<script lang="ts">
	import { ArrowLeft } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button';
	let {
		href = '/dashboard',
		label = 'Back to Dashboard'
	}: {
		href?: string;
		label?: string;
	} = $props();
</script>

<Button variant="outline" size="sm" class="shrink-0" {href}>
	<ArrowLeft class="size-4" />
	{label}
</Button>
