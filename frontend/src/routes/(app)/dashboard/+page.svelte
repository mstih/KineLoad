<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { Button } from '#lib/components/ui/button';
	import * as Card from '#lib/components/ui/card';
	import { auth } from '#lib/auth.svelte';
	import { logout } from '#lib/api/auth.api';
	import { listPlans, type Plan } from '#lib/api/plans.api';

	let plans = $state<Plan[]>([]);
	let loaded = $state(false);
	let loadError = $state('');

	onMount(async () => {
		try {
			const res = await listPlans();
			plans = res.plans;
		} catch {
			loadError = 'Error occured! Could not load your plans.';
		} finally {
			loaded = true;
		}
	});

	function formatDate(iso: string) {
		const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
		return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}

	// use logout function to send api to logout
	async function handleLogout() {
		try {
			await logout();
		} finally {
			auth.clear();
			await goto('/login');
		}
	}
</script>

<main class="min-h-svh bg-muted p-6">
	<div class="mx-auto max-w-3xl space-y-6">
		<header class="flex items-center justify-between">
			<div>
				<h1 class="text-2xl font-semibold tracking-tight">Dashboard</h1>
				<p class="text-sm text-muted-foreground">
					Signed in as {auth.user?.name}
				</p>
			</div>
			<Button variant="outline" onclick={handleLogout}>Log out</Button>
		</header>

		<section class="space-y-3">
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-semibold">Your Plans</h2>
				<Button size="sm" onclick={() => goto('/plans/new')}>New Plan</Button>
			</div>

			{#if !loaded}
				<p class="text-sm text-muted-foreground">Loading plans...</p>
			{:else if loadError}
				<p class="text-sm text-destructive">{loadError}</p>
			{:else if plans.length === 0}
				<Card.Root class="gap-2 p-6">
					<Card.Header class="p-0">
						<Card.Title class="text-base">No plans yet</Card.Title>
						<Card.Description>Create your first training plan to get started</Card.Description>
					</Card.Header>
				</Card.Root>
			{:else}
				<div class="grid gap-3">
					{#each plans as plan (plan.id)}
						<a
							href="/plans/{plan.id}"
							class="block rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						>
							<Card.Root class="gap-2 p-5 transition-colors hover:bg-accent/50">
								<Card.Header class="p-0">
									<Card.Title class="text-base">{plan.name}</Card.Title>
									<Card.Description>
										{plan.weeks} weeks - start {formatDate(plan.start_date)}
									</Card.Description>
								</Card.Header>
							</Card.Root>
						</a>
					{/each}
				</div>
			{/if}
		</section>
	</div>
</main>
