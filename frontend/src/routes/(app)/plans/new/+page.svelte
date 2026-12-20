<script lang="ts">
	import { APIError } from '#lib/api/client.ts';
	import { createPlan } from '#lib/api/plans.api.ts';
	import { Button } from '#lib/components/ui/button';
	import { goto } from '$app/navigation';
	import * as Card from '#lib/components/ui/card';
	import Label from '#lib/components/ui/label/label.svelte';
	import Input from '#lib/components/ui/input/input.svelte';
	import { ArrowLeft, LoaderCircle } from '@lucide/svelte';

	function getTodayISO() {
		const now = new Date();
		const y = now.getFullYear();
		const m = String(now.getMonth() + 1).padStart(2, '0');
		const d = String(now.getDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	}

	const today = getTodayISO();

	let name = $state('');
	let startDate = $state(today);
	let weeks = $state(16);
	let error = $state('');
	let fieldErrors = $state<Record<string, string>>({});
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		error = '';
		fieldErrors = {};
		busy = true;

		try {
			await createPlan({ name, startDate, weeks });
			await goto('/dashboard');
		} catch (err) {
			if (err instanceof APIError) {
				error = err.message;
				fieldErrors = err.details;
			} else {
				error = 'Error occured! Could not create a plan.';
			}
		} finally {
			busy = false;
		}
	}
</script>

<main class="min-h-svh bg-muted p-6">
	<div class="mx-auto max-w-lg space-y-6">
		<header class="flex items-center justify-between">
			<div>
				<h1 class="text-2xl font-semibold tracking-tight">Create New Plan</h1>
			</div>
			<Button variant="outline" size="sm" class="shrink-0" onclick={() => goto('/dashboard')}>
				<ArrowLeft class="size-4" />
				Back to Dashboard
			</Button>
		</header>

		<Card.Root class="gap-6 p-6">
			<Card.Content>
				<form onsubmit={submit} class="space-y-5">
					<div class="space-y-2">
						<Label for="name">Plan name</Label>
						<Input id="name" type="text" bind:value={name} placeholder="Training plan" />
						{#if fieldErrors.name}
							<p class="text-sm text-destructive">{fieldErrors.name}</p>
						{/if}
					</div>

					<div class="space-y-2">
						<Label for="startDate">Start Date</Label>
						<Input id="startDate" type="date" bind:value={startDate} min={today} />
						{#if fieldErrors.startDate}
							<p class="text-sm text-destructive">{fieldErrors.startDate}</p>
						{/if}
					</div>

					<div class="space-y-2">
						<Label for="weeks">Number of weeks</Label>
						<Input id="weeks" type="number" bind:value={weeks} min="1" max="52" />
						{#if fieldErrors.weeks}
							<p class="text-sm text-destructive">{fieldErrors.weeks}</p>
						{/if}
						<p class="text-xs text-muted-foreground">Between 1 and 52 weeks</p>
					</div>

					{#if error}
						<p class="text-sm text-destructive">{error}</p>
					{/if}

					<Button type="submit" class="w-full" disabled={busy}>
						{#if busy}
							<LoaderCircle class="size-4 animate-spin" />
							Creating...
						{:else}
							Create Plan
						{/if}
					</Button>
				</form>
			</Card.Content>
		</Card.Root>
	</div>
</main>
