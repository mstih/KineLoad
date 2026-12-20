<script lang="ts">
	import { goto } from '$app/navigation';
	import { LoaderCircle } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button';
	import { Input } from '#lib/components/ui/input';
	import { Label } from '#lib/components/ui/label';
	import * as Card from '#lib/components/ui/card';
	import { register } from '#lib/api/auth.api';
	import { APIError } from '#lib/api/client';

	let name = $state('');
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
			await register({ name, email, password });
			await goto('/login');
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
		<div class="space-y-1 text-center">
			<h1 class="text-2xl font-semibold tracking-tight">KineLoad</h1>
			<p class="text-sm text-muted-foreground">Training load planning</p>
		</div>

		<Card.Root class="gap-6 p-6">
			<Card.Header class="p-0">
				<Card.Title class="text-lg font-semibold">Create an account</Card.Title>
				<Card.Description>Sign up to start planning your training</Card.Description>
			</Card.Header>

			<Card.Content class="p-0">
				<form onsubmit={submit} class="space-y-5">
					<div class="space-y-2">
						<Label for="name">Name</Label>
						<Input
							id="name"
							type="text"
							bind:value={name}
							autocomplete="name"
							placeholder="Your name"
						/>
						{#if inputErrors.name}
							<p class="text-sm text-destructive">{inputErrors.name}</p>
						{/if}
					</div>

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
							autocomplete="new-password"
						/>
						{#if inputErrors.password}
							<p class="text-sm text-destructive">{inputErrors.password}</p>
						{/if}
						<p class="text-xs text-muted-foreground">At least 8 characters.</p>
					</div>

					{#if error}
						<p class="text-sm text-destructive">{error}</p>
					{/if}

					<Button type="submit" class="w-full" disabled={busy}>
						{#if busy}
							<LoaderCircle class="size-4 animate-spin" />
							Creating account...
						{:else}
							Create Account
						{/if}
					</Button>
				</form>
			</Card.Content>
		</Card.Root>

		<p class="text-center text-sm text-muted-foreground">
			Already have an account?
			<a href="/login" class="text-foreground underline underline-offset-4">Sign In</a>
		</p>
	</div>
</main>
