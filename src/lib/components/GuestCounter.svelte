<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	let { german }: { german: boolean } = $props();
	let digits = $state('');
	onMount(() => {
		fetch('/api/visits', { method: 'POST' })
			.then(async (response) => {
				if (response.ok) digits = String(await response.json()).padStart(7, '0');
			})
			.catch(() => {
				/* Omit the counter if it is offline. */
			});
	});
	let trail: HTMLDivElement;
	let last = -Infinity;
	let index = 0;
	function sprinkle(event: PointerEvent) {
		if (
			event.pointerType !== 'mouse' ||
			prefersReducedMotion.current ||
			event.timeStamp - last < 28
		)
			return;
		last = event.timeStamp;
		const star = document.createElement('span');
		star.className = 'spark';
		star.textContent = index % 2 ? '★' : '✦';
		star.style.color = ['#ff47dc', '#ffe900', '#00ffff', '#96ff00'][index++ % 4];
		star.style.left = event.clientX + 'px';
		star.style.top = event.clientY + 'px';
		trail.append(star);
		const flight = star.animate(
			[
				{ transform: 'translate(-50%,-50%) scale(1.2)' },
				{
					transform: `translate(${Math.random() * 50 - 25}px,54px) rotate(160deg) scale(.2)`,
					opacity: 0
				}
			],
			{ duration: 680 }
		);
		flight.onfinish = () => star.remove();
	}
</script>

<svelte:window onpointermove={sprinkle} />
<div bind:this={trail} class="trail" aria-hidden="true"></div>
{#if digits}
	<div class="visits">
		{german ? 'Du bist Besucher Nr.' : 'You are visitor no.'}
		<output>
			{#each digits.split('') as digit}<b>{digit}</b>{/each}
		</output>
	</div>
{/if}

<style>
	.trail {
		position: fixed;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		z-index: 9999;
	}
	.trail :global(.spark) {
		position: absolute;
		font:
			22px/1 Georgia,
			serif;
		text-shadow:
			1px 1px #50057a,
			0 0 5px currentColor;
	}
	.visits {
		margin-top: 18px;
		font:
			bold 14px Verdana,
			sans-serif;
	}
	output {
		display: inline-flex;
		vertical-align: middle;
		margin: 4px;
		border: 3px inset silver;
		background: black;
		padding: 2px;
		gap: 2px;
	}
	b {
		font:
			bold 20px/1.15 'Courier New',
			monospace;
		padding: 0 2px;
		color: #92ff57;
		text-shadow: 0 0 4px #6bff00;
		background: linear-gradient(#434343, #090909 47%, #555 49%, black 53%, #242424);
	}
</style>
