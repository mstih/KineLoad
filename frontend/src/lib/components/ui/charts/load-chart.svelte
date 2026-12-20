<script lang="ts">
	import Chart from 'chart.js/auto';
	import * as Card from '#lib/components/ui/card';

	let {
		title,
		labels = [],
		data = []
	}: {
		title: string;
		labels: string[];
		data: number[];
	} = $props();

	let canvas = $state<HTMLCanvasElement | undefined>(undefined);

	$effect(() => {
		const el = canvas;
		if (!el) return;

		const chart = new Chart(el, {
			type: 'line',
			data: {
				labels,
				datasets: [
					{
						data,
						borderColor: '#18181b',
						backgroundColor: 'rgba(24,24,27,0.08)',
						fill: true,
						tension: 0.35,
						pointRadius: 2.5,
						pointBackgroundColor: '#18181b',
						borderWidth: 2
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: { legend: { display: false } },
				scales: {
					x: {
						title: { display: true, text: 'Week', color: '#71717a' },
						grid: { display: false },
						ticks: { color: '#71717a' }
					},
					y: {
						beginAtZero: true,
						title: { display: true, text: 'Load', color: '#71717a' },
						grid: { color: 'rgba(0, 0, 0, 0.05)' },
						ticks: { color: '#71717a' }
					}
				}
			}
		});

		return () => chart.destroy();
	});
</script>

<Card.Root class="gap-3 p-5">
	<Card.Header class="p-0">
		<Card.Title class="text-base font-semibold">{title}</Card.Title>
	</Card.Header>
	<Card.Content class="p-0">
		<div class="h-72">
			<canvas bind:this={canvas}></canvas>
		</div>
	</Card.Content>
</Card.Root>
