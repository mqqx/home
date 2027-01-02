<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { messages, type Locale } from '#lib/i18n.ts';
	import Book from './Book.svelte';
	let { era, locale }: { era: string; locale: Locale } = $props();
	const de = $derived(locale === 'de'),
		t = $derived(messages(locale));
	let friend = $state(false),
		glitter = $state('xX_Max_Xx'),
		wall = $state(0),
		message = $state(''),
		show = $state(true),
		music = $state(''),
		index = $state(0),
		status = $state('Online'),
		popup = $state(false),
		opened = $state(false);
	let timer: ReturnType<typeof setTimeout>;
	const projects = $derived([
		{ name: 'Raxi', text: t.showcaseText[0], file: 'plan-' + locale },
		...Object.entries(t.projects).map(([name, item]) => ({
			name,
			text: item.text,
			file:
				name === 'Office'
					? 'office'
					: (name === 'Dashboard' ? 'pm25' : name.toLowerCase()) + '-' + locale
		}))
	]);
	const current = $derived(projects[index]);
	function notify(text: string) {
		message = text;
		clearTimeout(timer);
		timer = setTimeout(() => (message = ''), 3500);
	}
	function nudge() {
		if (!prefersReducedMotion.current)
			document.querySelector('main')?.animate(
				[-5, 5, -4, 4, 0].map((x) => ({ transform: 'translateX(' + x + 'px)' })),
				{ duration: 340 }
			);
		notify(de ? 'Max stupst zurück!' : 'Max nudged you back!');
	}
	function soundtrack(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (file) {
			if (music) URL.revokeObjectURL(music);
			music = URL.createObjectURL(file);
		}
	}
	function parody(event: MouseEvent) {
		if (
			era === '2001' &&
			!(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
		)
			notify(de ? 'Mein HTML klauen ist verboten!!!' : 'Stealing my HTML is prohibited!!!');
	}
	function wallpaper() {
		wall = (wall + 1) % 3;
		document.body.dataset.wall = String(wall);
	}
	function printPage() {
		window.print();
	}
	onMount(() => {
		if (era === '2012') notify(de ? '1 neuer Besucher. Du bist es.' : "1 new visitor. It's you.");
		if (era === '2001') {
			const hour = Number(
				new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit' }).format(
					new Date()
				)
			);
			status =
				hour < 8
					? de
						? 'Schläft'
						: 'Sleeping'
					: hour < 12
						? 'Online'
						: hour < 18
							? 'Coding'
							: de
								? 'Abwesend'
								: 'Away';
		}
	});
	onDestroy(() => {
		if (typeof document !== 'undefined') delete document.body.dataset.wall;
		if (music) URL.revokeObjectURL(music);
		clearTimeout(timer);
	});
</script>

<svelte:window
	oncontextmenu={parody}
	onkeydown={(e) => {
		if (era === '2016' && e.key === 'Escape') show = false;
	}}
/>
<div class="extras">
	{#if era === '1995'}
		<div class="rainbow"></div>
		<div class="row">
			<b class="construction">🚧 {de ? 'Baustelle' : 'Under construction'} 🚧</b>
			<b class="browser">N ★ {de ? 'Optimiert für' : 'Best viewed with'} Netscape Navigator</b>
			<button onclick={printPage}>{de ? 'Druckversion' : 'Print this page'}</button>
			<button onclick={() => (document.documentElement.dataset.speed = '56k')}>☎ 56k</button>
		</div>
		<div class="rainbow"></div>
	{:else if era === '2001'}
		<div class="ticker">
			<span>
				+++ {de
					? 'BREAKING NEWS · Der Besucherzähler funktioniert! · Bitte das Internet vor dem Verlassen ausschalten.'
					: 'BREAKING NEWS · The counter works! · Please switch off the internet when you leave.'} +++
			</span>
		</div>
		<p>
			● Webmaster · {status}
			<button onclick={() => (show = !show)}>
				🐠 {de ? 'Aquarium' : 'Fish tank'}
				{show ? '−' : '+'}
			</button>
		</p>
		{#if show}<div class="fish" aria-hidden="true">
				{#each ['🐠', '🐟', '🫧', '🐡', '🐠', '🫧'] as fish, i}<span
						style:animation-delay={-3 * i + 's'}
						style:bottom={(i % 3) * 7 + 'px'}
					>
						{fish}
					</span>{/each}
			</div>{/if}
		<Book {de} />
	{:else if era === '2007'}
		<div class="social">
			<div>
				<h2>{de ? 'Max’ Stimmung' : "Max's mood"}</h2>
				<p>😴 Debugging</p>
				<p>♥ {de ? 'Es ist kompliziert mit JavaScript' : "It's complicated with JavaScript"}</p>
				<button aria-pressed={friend} onclick={() => (friend = !friend)}>
					{friend
						? '✓ ' + (de ? 'Befreundet' : 'Friends')
						: '＋ ' + (de ? 'Freund hinzufügen' : 'Add to friends')}
				</button>
				<button onclick={nudge}>☞ {de ? 'Anstupsen' : 'Send a nudge'}</button>
				<button onclick={wallpaper}>✿ {de ? 'Hintergrund' : 'Wallpaper'}</button>
			</div>
			<div>
				<h2>Top 8</h2>
				<div class="friends">
					{#each ['Java', 'Spring Boot', 'Vue', 'TypeScript', 'SQLite', 'Docker', 'Git', 'Coffee'] as name, i}<div>
							<b style:background={'hsl(' + i * 43 + ' 62% 32%)'}>
								{['♨', '❧', 'V', 'TS', '▤', '▦', '⑂', '☕'][i]}
							</b>{name}
						</div>{/each}
				</div>
			</div>
		</div>
		<details>
			<summary>✨ Glitter Generator</summary><input
				maxlength="36"
				bind:value={glitter}
				aria-label="Glitter"
			/>
			<p class="glitter">★ {glitter} ★</p>
		</details>
	{:else if era === '2012'}
		<div class="row">
			<a class="rss" href="/rss.xml">◔ RSS</a>
			{#each ['Google+', 'StudiVZ', 'Orkut'] as network}<button
					onclick={() =>
						notify(network + (de ? ' ist leider schon offline.' : ' went offline. Forever.'))}
				>
					{network} +1
				</button>{/each}
		</div>
		<div class="binder">
			<div class="paper">
				<h3>hmmr.dev App Store</h3>
				<div class="row">
					{#each projects as app, i}<button aria-pressed={i === index} onclick={() => (index = i)}>
							{app.name}
						</button>{/each}
				</div>
				{#key index}<div class="leaf">
						<img src={'/showcase/' + current.file + '.webp'} alt={current.name} />
						<div>
							<h3>{current.name}</h3>
							<p>{current.text}</p>
						</div>
					</div>{/key}
				<div class="row">
					<button onclick={() => (index = (index + 4) % 5)}>◀</button>{index + 1} / 5<button
						onclick={() => (index = (index + 1) % 5)}
					>
						▶
					</button>
				</div>
			</div>
		</div>
	{:else if era === '2016'}
		<button class="burger" aria-expanded={opened} onclick={() => (opened = !opened)}>
			☰ {de ? 'Menü' : 'Menu'}
		</button>
		{#if opened}<div class="row">
				{#each de ? ['Nichts', 'Mehr Nichts', 'Menü schließen'] : ['Nothing', 'More nothing', 'Close menu'] as label}<button
						onclick={() => (opened = false)}
					>
						{label}
					</button>{/each}
			</div>{/if}
		<div class="parallax">Hello, world.</div>
		{#each ['Coffee', 'CSS centering', 'Inbox zero'] as label, i}<div class="skill">
				{label} · {[100, 73, 2][i]}%
				<div style:width={[100, 73, 2][i] + '%'}></div>
			</div>{/each}
		<button
			class="fab"
			aria-label="+"
			onclick={() => {
				popup = !popup;
				notify(popup ? '＋ 1' : '− 1');
			}}
		>
			{popup ? '×' : '+'}
		</button>
		{#if show}<div class="cookies" role="dialog" aria-label="Cookies">
				<b>🍪 {de ? 'Wir nutzen Kekse.' : 'We use cookies.'}</b>
				<p>
					{de
						? 'Genau einen für deine Sprache. Der Rest ist Show.'
						: 'Exactly one for your language. The rest is for show.'}
				</p>
				<button onclick={() => (show = false)}>{de ? 'Alles aufessen' : 'Eat them all'}</button>
				<button onclick={() => (show = false)}>{de ? 'Nur Krümel' : 'Crumbs only'}</button>
			</div>{/if}
	{/if}
	{#if era === '2001' || era === '2007'}
		<div class="player">
			<label>
				♫ {de ? 'Eigene Musik · nur lokal' : 'Choose music · local only'}<input
					type="file"
					accept="audio/*"
					onchange={soundtrack}
				/>
			</label>
			{#if music}<audio controls loop src={music}></audio>{/if}
		</div>
	{/if}
	{#if message}<div class="toast" role="status">{message}</div>{/if}
</div>

<style>
	.extras {
		margin-top: 18px;
		clear: both;
	}
	button,
	.rss {
		font: inherit;
		padding: 4px 8px;
		cursor: pointer;
		margin: 3px;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		flex-wrap: wrap;
	}
	.rainbow {
		height: 5px;
		margin: 15px 0;
		background: linear-gradient(90deg, red, orange, yellow, lime, blue, violet);
	}
	.browser,
	.construction,
	.rss {
		font: bold 12px Arial;
		padding: 7px;
		color: white;
		background: #113e52;
		border: 3px outset silver;
	}
	.construction {
		color: black;
		background: gold;
		animation: bob 1s infinite alternate;
	}
	@keyframes bob {
		to {
			transform: rotate(-4deg);
		}
	}
	.ticker {
		overflow: hidden;
		background: #070710;
		color: lime;
		font: bold 14px monospace;
		margin: 12px auto;
		padding: 4px;
	}
	.ticker span {
		white-space: nowrap;
		display: inline-block;
		animation: scroll 20s linear infinite;
		animation-delay: -6s;
	}
	@keyframes scroll {
		from {
			transform: translateX(70%);
		}
		to {
			transform: translateX(-100%);
		}
	}
	.fish {
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100%;
		height: 55px;
		pointer-events: none;
		overflow: hidden;
		z-index: 3;
		background: linear-gradient(transparent, #079de844);
	}
	.fish span {
		position: absolute;
		font-size: 24px;
		animation: swim 18s linear infinite;
	}
	@keyframes swim {
		from {
			left: 100%;
		}
		to {
			left: -50px;
		}
	}
	.player {
		max-width: 360px;
		margin: 10px auto;
		background: linear-gradient(#34435c, #111);
		color: #9cfa75;
		padding: 5px 10px;
		border: 3px ridge silver;
		font: 12px monospace;
	}
	.player input,
	.player audio {
		display: block;
		width: 100%;
		margin: 4px 0;
	}
	.social {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
	}
	.social p {
		margin: 8px 0;
	}
	.friends {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		text-align: center;
		color: var(--link);
		font: bold 11px Arial;
		gap: 6px;
	}
	.friends b {
		display: grid;
		place-items: center;
		font: bold 21px Arial;
		height: 46px;
		color: white;
		border: 2px solid #69c;
		margin-bottom: 3px;
	}
	summary {
		cursor: pointer;
		margin: 8px 0;
	}
	.glitter {
		font: bold italic 34px Georgia;
		color: #ff009a;
		text-shadow: 2px 2px #480095;
		overflow-wrap: anywhere;
		animation: sparkle 1.5s infinite alternate;
	}
	@keyframes sparkle {
		to {
			color: #00acaf;
			text-shadow: -2px -2px gold;
		}
	}
	.toast,
	.cookies {
		position: fixed;
		right: 14px;
		bottom: 16px;
		max-width: 90vw;
		z-index: 20;
		background: #272b34;
		color: white;
		padding: 14px;
		box-shadow: 0 5px 16px #0006;
		border-radius: 6px;
	}
	.rss {
		background: linear-gradient(orange, #d43e00);
		border-radius: 8px;
	}
	.binder {
		margin-top: 18px;
		padding: 12px;
		background: repeating-linear-gradient(55deg, #ffffff08 0 1px, transparent 1px 4px), #653521;
		border: 2px dashed #e0b08a;
		border-radius: 12px;
		box-shadow:
			0 0 0 4px #562c18,
			0 4px 9px #0006;
	}
	.paper {
		overflow: clip;
		background: #fffae7;
		color: #39281d;
		padding: 12px;
		text-align: center;
		font: 16px Georgia;
		box-shadow: 0 4px #cabab0;
	}
	.paper button {
		color: #222;
		background: linear-gradient(white, #ccc);
		border: 1px solid #888;
		border-radius: 6px;
	}
	.paper button[aria-pressed='true'] {
		background: #1860ad;
		color: white;
	}
	.leaf {
		display: flex;
		align-items: center;
		gap: 14px;
		text-align: left;
		margin: 12px 0;
		transform-origin: left;
		animation: turn 0.5s;
	}
	.leaf img {
		width: 50%;
		border-radius: 4px;
	}
	@keyframes turn {
		from {
			transform: perspective(1600px) rotateY(70deg);
		}
	}
	.parallax {
		margin: 15px 0;
		background: repeating-linear-gradient(
				135deg,
				#303f9f 0 80px,
				#536dfe 80px 160px,
				#c2185b 160px 230px
			)
			fixed;
		color: white;
		text-align: center;
		font: 300 30px/5 Arial;
	}
	.skill {
		margin: 12px auto;
	}
	.skill div {
		background: #c2185b;
		height: 7px;
		transform-origin: left;
		animation: fill 1.2s;
	}
	@keyframes fill {
		from {
			transform: scaleX(0);
		}
	}
	.burger,
	.fab,
	.cookies button {
		border: none;
		background: #3949ab;
		color: white;
		padding: 8px 16px;
		box-shadow: 0 3px 8px #0004;
	}
	.fab {
		position: fixed;
		right: 20px;
		bottom: 22px;
		border-radius: 50%;
		font-size: 24px;
		background: #c2185b;
		width: 56px;
		height: 56px;
		z-index: 4;
	}
	.fab:active {
		box-shadow: 0 0 0 44px #ff408144;
	}
	.fab {
		transition: box-shadow 0.4s;
	}
	.cookies {
		inset: 0;
		max-width: none;
		background: #1a237ef5;
		display: grid;
		place-content: center;
		text-align: center;
		gap: 12px;
		font-size: 19px;
	}
	.cookies b {
		font-size: clamp(24px, 5vw, 60px);
	}
	.cookies button {
		background: #c2185b;
	}
	@media (max-width: 680px) {
		.social {
			grid-template-columns: 1fr;
		}
		.leaf {
			display: block;
		}
		.leaf img {
			width: 100%;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.extras * {
			animation: none;
			transition: none;
		}
		.ticker span {
			white-space: normal;
		}
		.parallax {
			background-attachment: scroll;
		}
		.fish {
			display: none;
		}
	}
</style>
