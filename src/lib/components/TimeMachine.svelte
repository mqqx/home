<script lang="ts">
	import { onMount } from 'svelte';
	let { era, de, choose }: { era: string; de: boolean; choose: (value: string) => void } = $props();
	const years = ['1995', '1998', '2001', '2007', '2012', '2016'];
	let seen = $state<string[]>([]),
		speed = $state('Fibre'),
		broken = $state(false);
	let panel: HTMLDialogElement;
	let date = $state('');
	onMount(() => {
		try {
			seen = years.concat('terminal').filter((y) => localStorage.getItem('visited-' + y));
		} catch {}
	});
	$effect(() => {
		const now = new Date();
		now.setFullYear(Number(era) || 1984);
		date = now.toLocaleDateString(de ? 'de' : 'en', { dateStyle: 'long' });
		if (!seen.includes(era)) {
			seen.push(era);
			try {
				localStorage.setItem('visited-' + era, '1');
			} catch {}
		}
	});
	function random() {
		const options = years.filter((y) => y !== era);
		panel.close();
		choose(options[Math.floor(Math.random() * options.length)]);
	}
	function connect(name: string) {
		speed = name;
		panel.close();
		delete document.documentElement.dataset.speed;
		void document.body.offsetWidth;
		document.documentElement.dataset.speed = name;
	}
</script>

<button
	class="machine"
	title={de ? 'Zeitmaschine' : 'Time machine'}
	onclick={() => {
		speed = document.documentElement.dataset.speed ?? 'Fibre';
		panel.showModal();
	}}
>
	⏳
</button>
<dialog bind:this={panel} onclose={() => (broken = false)}>
	{#if broken}
		<h2>
			⚠ {era === '1998'
				? 'Illegal operation'
				: era === '2016'
					? 'ERR_TOO_MANY_COFFEES'
					: 'Error 418'}
		</h2>
		<p>{de ? 'Der Webmaster ist eine Teekanne.' : 'The webmaster is a teapot.'}</p>
		<button onclick={() => (broken = false)}>☕ {de ? 'Kaffee einfüllen' : 'Insert coffee'}</button>
	{:else}
		<h2>{de ? 'Zeitmaschine' : 'Time machine'} · {era}</h2>
		<p>{de ? 'Zuletzt aktualisiert' : 'Last updated'} · {date}</p>
		<button onclick={random}>⚄ {de ? 'Zufallsreise' : "I'm feeling nostalgic"}</button>
		<button onclick={() => (broken = true)}>
			⚠ {de ? 'Absturz simulieren' : 'Simulate crash'}
		</button>
		<p>{de ? 'Verbindung simulieren' : 'Simulated connection'}</p>
		{#each ['56k', 'ISDN', 'DSL', 'Fibre'] as name}<button
				aria-pressed={speed === name}
				onclick={() => connect(name)}
			>
				{name}
			</button>{/each}
		<p>
			🏆 {seen.filter((y) => years.includes(y)).length}/6 {de ? 'Epochen' : 'eras'}
			{seen.includes('terminal') ? ' · 🖥 Hacker' : ''}
		</p>
		{#each years as y}<button
				onclick={() => {
					panel.close();
					choose(y);
				}}
			>
				{seen.includes(y) ? '★' : '☆'}
				{y}
			</button>{/each}
		<p>↑ ↑ ↓ ↓ ← → ← → B A</p>
		<button onclick={() => panel.close()}>{de ? 'Schließen' : 'Close'}</button>
	{/if}
</dialog>

<style>
	button {
		padding: 7px;
		cursor: pointer;
		font: inherit;
		color: inherit;
		background: var(--bg);
		border: 1px solid var(--line);
		margin: 2px;
	}
	button:hover,
	button[aria-pressed='true'] {
		background: var(--fg);
		color: var(--bg);
	}
	.machine {
		background: none;
		border: 0;
		padding: 4px;
		font-size: 17px;
	}
	dialog {
		margin: auto;
		padding: 20px;
		width: min(94vw, 430px);
		background: var(--bg);
		color: var(--fg);
		font: 15px/1.5 var(--sans);
		border: 3px outset silver;
	}
	dialog::backdrop {
		background: #0008;
	}
	p {
		margin: 10px 0;
	}
</style>
