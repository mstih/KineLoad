<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { auth } from '#lib/auth.svelte';

	let { children } = $props();
	let checked = $state(false);

	onMount(async () => {
		try {
			await auth.load();
		} catch {
			await goto('/login');
			return;
		}
		checked = true;
	});
</script>

{#if !checked}
	<div class="grid min-h-svh place-items-center bg-muted">
		<p class="text-sm text-muted-foreground">Loading...</p>
	</div>
{:else if auth.user}
	{@render children()}
{/if}
