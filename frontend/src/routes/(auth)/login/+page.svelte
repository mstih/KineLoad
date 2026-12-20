<script lang="ts">
	import { Button } from '#lib/components/ui/button';
	import { Input } from '#lib/components/ui/input';
	import * as Card from '#lib/components/ui/card';
	import { login } from '#lib/api/auth.api.ts';
	import { goto } from '$app/navigation';
	import { APIError } from '#lib/api/client.ts';
	import { Label } from '#lib/components/ui/label';
	import { LoaderCircle } from '@lucide/svelte';

	// State variables
	let email = $state('');
	let password = $state('');
	let error = $state('');
	let inputErrors = $state<Record<string, string>>({});
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		error = '';
		inputErrors = {};
		busy = true;

		try {
			await login({ email, password });
			await goto('/dashboard');
		} catch (err) {
			if (err instanceof APIError) {
				error = err.message;
				inputErrors = err.details;
			} else {
				error = 'Cannot reach the API.';
			}
		} finally {
			busy = false;
		}
	}
</script>

<main class="grid min-h-svh place-items-center bg-muted p-6">
	<div class="w-full max-w-sm space-y-6">
		<div class="flex flex-col items-center gap-3">
			<div class="space-y-1 text-center">
				<h1 class="text-2xl font-semibold tracking-tight">KineLoad</h1>
				<p class="text-sm text-muted-foreground">Training load planning</p>
			</div>
		</div>

		<Card.Root class="gap-6 p-6">
			<Card.Header class="p-0">
				<Card.Title class="text-lg font-semibold">Sign In</Card.Title>
				<Card.Description>Enter your email and password</Card.Description>
			</Card.Header>
			<Card.Content class="p-0">
				<form onsubmit={submit} class="space-y-5">
					<div class="space-y-2">
						<Label for="email">Email</Label>
						<Input
							id="email"
							type="email"
							bind:value={email}
							autocomplete="email"
							placeholder="name@email.com"
						/>

						{#if inputErrors.email}
							<p class="text-sm text-destructive">{inputErrors.email}</p>
						{/if}
					</div>

					<div class="space-y-2">
						<Label for="password">Password</Label>
						<Input
							id="password"
							type="password"
							bind:value={password}
							autocomplete="current-password"
						/>

						{#if inputErrors.password}
							<p class="text-sm text-destructive">{inputErrors.password}</p>
						{/if}
					</div>

					{#if error}
						<p class="text-sm text-destructive">{error}</p>
					{/if}

					<Button type="submit" class="w-full" disabled={busy}>
						{#if busy}
							<LoaderCircle class="size-4 animate-spin" />
							Signing in...
						{:else}
							Sign In
						{/if}
					</Button>
				</form>
			</Card.Content>
		</Card.Root>

		<p class="text-center text-sm text-muted-foreground">
			No account?
			<a href="/register" class="text-foreground underline underline-offset-4">Register now</a>
		</p>
	</div>
</main>
