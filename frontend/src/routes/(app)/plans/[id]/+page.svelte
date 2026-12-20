<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { Button } from '#lib/components/ui/button/';
	import * as Card from '#lib/components/ui/card';
	import {
		Root as TableRoot,
		Header as TableHeader,
		Body as TableBody,
		Row as TableRow,
		Head as TableHead,
		Cell as TableCell
	} from '#lib/components/ui/table';
	import { deletePlan, getPlan, type Plan } from '#lib/api/plans.api';
	import {
		calculateStrengthLoad,
		calculateEnduranceLoad,
		calculateFlexibilityLoad
	} from '@kineload/shared';
	import LoadChart from '#lib/components/ui/charts/load-chart.svelte';
	import { ArrowLeft } from '@lucide/svelte';

	const planId = Number(page.params.id);

	let plan = $state<Plan | null>(null);
	let weeks = $state<any[]>([]);
	let loaded = $state(false);
	let loadError = $state('');
	let deleting = $state(false);

	onMount(async () => {
		try {
			const res = await getPlan(planId);
			plan = res.plan;
			weeks = res.weeks;
		} catch {
			loadError = "Could not load this plan. It may not exist or you don't have access to it.";
		} finally {
			loaded = true;
		}
	});

	function getStrengthLoad(w: any) {
		if (!w.strength) return 0;
		return calculateStrengthLoad(
			w.strength.exercises,
			w.strength.reps,
			w.strength.sets,
			w.strength.intensity
		);
	}

	function getEnduranceLoad(w: any) {
		if (!w.endurance) return 0;
		return calculateEnduranceLoad(w.endurance.duration_min, w.endurance.intensity);
	}

	function getFlexibilityLoad(w: any) {
		if (!w.flexibility) return 0;
		return calculateFlexibilityLoad(
			w.flexibility.exercises,
			w.flexibility.sets,
			w.flexibility.hold_seconds
		);
	}

	function formatDate(value: string) {
		const [y, m, d] = value.slice(0, 10).split('-').map(Number);
		return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}

	const weekLabels = $derived(weeks.map((w) => `W${w.week_number}`));
	const strengthData = $derived(weeks.map((w) => getStrengthLoad(w)));
	const enduranceData = $derived(weeks.map((w) => getEnduranceLoad(w)));
	const flexibilityData = $derived(weeks.map((w) => getFlexibilityLoad(w)));

	async function handleDelete() {
		deleting = true;
		try {
			await deletePlan(planId);
		} catch {
		} finally {
			deleting = false;
			await goto('/dashboard');
		}
	}
</script>

<main class="min-h-svh bg-muted p-6">
	<div class="mx-auto max-w-5xl space-y-6">
		<header class="flex items-center justify-between">
			<div class="min-w-0">
				{#if plan}
					<h1 class="text-lg font-semibold tracking-tight">{plan.name}</h1>
				{/if}
			</div>
			<Button variant="outline" size="sm" class="shrink-0" onclick={() => goto('/dashboard')}>
				<ArrowLeft class="size-4" />
				Back to Dashboard
			</Button>
			<Button variant="destructive" size="sm" onclick={handleDelete} disabled={deleting}>
				{deleting ? 'Deleting...' : 'Delete Plan'}
			</Button>
		</header>
		{#if !loaded}
			<p class="text-sm text-muted-foreground">Loading plan...</p>
		{:else if loadError}
			<Card.Root>
				<Card.Content class="text-destructive">{loadError}</Card.Content>
			</Card.Root>
		{:else if plan}
			<Card.Root class="px-8">
				<Card.Header>
					<Card.Title class="text-xl font-semibold">Weekly load</Card.Title>
					<Card.Description class="text-xs">Length: {plan.weeks} Weeks</Card.Description>
					<Card.Description class="text-xs">
						Started: {formatDate(plan.start_date)}
					</Card.Description>
				</Card.Header>
				<Card.Content class="p-0">
					{#if weeks.length === 0}
						<p class="p-6 text-sm text-muted-foreground">No weeks defined for this plan yet.</p>
					{:else}
						<div class="max-h-112 overflow-y-auto rounded-lg border p-2">
							<TableRoot>
								<TableHeader class="sticky top-0 z-10 bg-card">
									<TableRow class="hover:bg-transparent">
										<TableHead class="w-20 font-medium text-muted-foreground">Week</TableHead>
										<TableHead class="text-right font-medium text-muted-foreground">
											Strength
										</TableHead>
										<TableHead class="text-right font-medium text-muted-foreground">
											Endurance
										</TableHead>
										<TableHead class="text-right font-medium text-muted-foreground">
											Flexibility
										</TableHead>
										<TableHead class="w-20 text-right"></TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{#each weeks as week (week.id)}
										<TableRow>
											<TableCell class="font-medium">Week {week.week_number}</TableCell>
											<TableCell class="text-right tabular-nums">
												{getStrengthLoad(week).toLocaleString()}
											</TableCell>
											<TableCell class="text-right tabular-nums">
												{getEnduranceLoad(week).toLocaleString()}
											</TableCell>
											<TableCell class="text-right tabular-nums">
												{getFlexibilityLoad(week).toLocaleString()}
											</TableCell>
											<TableCell class="text-right">
												<Button variant="outline" size="sm">Edit</Button>
											</TableCell>
										</TableRow>
									{/each}
								</TableBody>
							</TableRoot>
						</div>
					{/if}
				</Card.Content>
			</Card.Root>
			<div class="grid gap-6 md:grid-cols-3">
				<LoadChart title="Strength Load" labels={weekLabels} data={strengthData} />
				<LoadChart title="Endurance Load" labels={weekLabels} data={enduranceData} />
				<LoadChart title="Flexibility Load" labels={weekLabels} data={flexibilityData} />
			</div>
		{/if}
	</div>
</main>
