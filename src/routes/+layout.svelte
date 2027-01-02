<script lang="ts">
	import './eras.css';
	import TimeMachine from '#lib/components/TimeMachine.svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	let sequence = 0;
	const code = [
		'ArrowUp',
		'ArrowUp',
		'ArrowDown',
		'ArrowDown',
		'ArrowLeft',
		'ArrowRight',
		'ArrowLeft',
		'ArrowRight',
		'b',
		'a'
	];
	let unlocked = $state(false);
	function key(e: KeyboardEvent) {
		if (
			e.target instanceof HTMLInputElement ||
			e.target instanceof HTMLTextAreaElement ||
			e.target instanceof HTMLSelectElement
		)
			return;
		sequence = e.key === code[sequence] ? sequence + 1 : e.key === 'ArrowUp' ? 1 : 0;
		if (sequence === code.length) {
			sequence = 0;
			unlocked = true;
			selectEra('terminal');
		}
	}
	setContext('exit', () => selectEra(''));
	import { replaceState } from '$app/navigation';
	const styleQuery = $derived.by(() => {
		const shared = page.url.searchParams.get('theme');
		return shared && /^(1995|1998|terminal|2001|2007|2012|2016|today)$/.test(shared)
			? '?theme=' + shared
			: '';
	});
	import { onMount, setContext } from 'svelte';
	let era = $state('');
	setContext('era', () => era);
	onMount(() => {
		era = document.documentElement.dataset.era ?? '';
	});
	function selectEra(value: string) {
		if (!value) delete document.documentElement.dataset.speed;
		if (value && !prefersReducedMotion.current)
			document.querySelector('main')?.animate(
				[
					{ opacity: 0.25, transform: 'scale(.95)', filter: 'hue-rotate(160deg)' },
					{ opacity: 1, transform: 'none', filter: 'none' }
				],
				{ duration: 420 }
			);
		era = value;
		const url = new URL(location.href);
		if (value) url.searchParams.set('theme', value);
		else url.searchParams.delete('theme');
		replaceState(url, page.state);
		document.documentElement.dataset.era = value;
		try {
			localStorage.setItem('era', value);
		} catch {
			/* Storage may be disabled. */
		}
	}

	import '@fontsource/archivo/latin-800.css';
	import '@fontsource/ibm-plex-sans/latin-400.css';
	import '@fontsource/ibm-plex-mono/latin-400.css';
	import '@fontsource/ibm-plex-mono/latin-500.css';
	import { page } from '$app/state';
	import { messages } from '#lib/i18n.ts';

	let { data, children } = $props();
	const t = $derived(messages(data.locale));
	const other = $derived(data.locale === 'de' ? 'en' : 'de');

	function switchTheme() {
		const root = document.documentElement;
		const next = getComputedStyle(root).colorScheme === 'light' ? 'dark' : 'light';
		root.dataset.theme = next;
		try {
			localStorage.setItem('theme', next);
		} catch {
			// Keep the selection for this page when storage is unavailable.
		}
	}
</script>

<svelte:window onkeydown={key} /><svelte:head>
	<title>{t.title}</title>
	<meta name="description" content={t.description} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={t.title} />
	<meta property="og:description" content={t.description} />
	<meta property="og:url" content={`https://hmmr.dev${page.url.pathname}`} />
	<meta property="og:image" content="https://hmmr.dev/brand/share.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="hmmr.dev — Software Engineering" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="https://hmmr.dev/brand/share.png" />
</svelte:head>

<div class="wrap">
	<header>
		<a class="mark" href="/{styleQuery}">
			<img class="on-dark" src="/brand/header-dark.svg" width="1005" height="250" alt="hmmr.dev" />
			<img
				class="on-light"
				src="/brand/header-light.svg"
				width="1005"
				height="250"
				alt="hmmr.dev"
			/>
		</a>
		<select
			aria-label={data.locale === 'de' ? 'Webdesign' : 'Website style'}
			value={era}
			onchange={(event) => selectEra(event.currentTarget.value)}
		>
			<option value="">{data.locale === 'de' ? 'Heute' : 'Today'}</option>
			<option value="1995">1995 · WWW</option>
			<option value="1998">1998 · Desktop</option>{#if unlocked || era === 'terminal'}<option
					value="terminal"
				>
					Terminal
				</option>{/if}<option value="2001">2001 · Homepage</option>
			<option value="2007">2007 · MySpace</option>
			<option value="2012">2012 · Retina</option>
			<option value="2016">2016 · Material</option>
		</select>
		<a
			class="lang"
			href="/lang/{other}?back={encodeURIComponent(page.url.pathname + styleQuery)}"
			hreflang={other}
			title={t.switchTo}
			data-sveltekit-reload
		>
			<span class={{ on: data.locale === 'en' }}>EN</span> /
			<span class={{ on: data.locale === 'de' }}>DE</span>
		</a>
		<button type="button" onclick={switchTheme}>
			<span class="on-dark" title={t.lightMode}>
				<svg aria-hidden="true" viewBox="0 0 24 24">
					<circle cx="12" cy="12" r="4" /><path
						d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"
					/>
				</svg><span class="sr">{t.lightMode}</span>
			</span>
			<span class="on-light" title={t.darkMode}>
				<svg aria-hidden="true" viewBox="0 0 24 24">
					<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" />
				</svg><span class="sr">{t.darkMode}</span>
			</span>
		</button>
		{#if era}<TimeMachine {era} de={data.locale === 'de'} choose={selectEra} />{/if}
	</header>

	<main>{@render children()}</main>

	<footer>
		<span>© {new Date().getFullYear()} hmmr dev LLC</span>
		<a href="/legal{styleQuery}">{t.legal}</a>
		<a href="/privacy{styleQuery}">{t.privacy}</a>
	</footer>
</div>

<style>
	:global(:root) {
		--bg: light-dark(#f6f3ec, #0f0f0d);
		--fg: light-dark(#17160f, #eeeae2);
		--muted: light-dark(#6f6b61, #8f8b82);
		--line: light-dark(#ddd8cc, #2a2925);
		--h0: light-dark(#e7e2d6, #1d1c19);
		--h1: light-dark(#b5e3c0, #173a22);
		--h2: light-dark(#6cc486, #1f6b37);
		--h3: light-dark(#2a9a4f, #2ea44f);
		--h4: light-dark(#146b32, #4ade80);
		--accent: light-dark(#2a9a4f, #4ade80);
		--tip-bg: light-dark(#17160f, #f2eee6);
		--tip-fg: light-dark(#f6f3ec, #15140f);
		--sans: 'IBM Plex Sans', system-ui, sans-serif;
		--mono: 'IBM Plex Mono', ui-monospace, monospace;
		--display: 'Archivo', system-ui, sans-serif;
	}

	:global(:root) {
		color-scheme: dark;
		--on-dark: block;
		--on-light: none;
	}
	@media (prefers-color-scheme: light) {
		:global(:root:not([data-theme])) {
			color-scheme: light;
			--on-dark: none;
			--on-light: block;
		}
	}
	:global(:root[data-theme='light']) {
		color-scheme: light;
		--on-dark: none;
		--on-light: block;
	}
	.on-dark {
		display: var(--on-dark);
	}
	.on-light {
		display: var(--on-light);
	}
	button {
		background: none;
		color: var(--muted);
		border: 0;
		cursor: pointer;
		padding: 11px;
		margin: 0 -11px 0 6px;
	}
	button:hover,
	button:focus-visible {
		color: var(--fg);
	}
	button svg {
		display: block;
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	:global(*) {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
	}
	:global(body) {
		background: var(--bg);
		color: var(--fg);
		font: 400 17px/1.6 var(--sans);
		-webkit-font-smoothing: antialiased;
	}
	:global(a) {
		color: inherit;
	}
	.wrap {
		max-width: 1080px;
		margin: 0 auto;
		padding: 40px 40px 32px;
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}
	header {
		display: flex;
		justify-content: flex-start;
		align-items: center;
	}
	.mark img {
		width: min(252px, calc(100vw - 296px));
		height: auto;
	}
	select {
		margin-left: auto;
		width: clamp(82px, 18vw, 162px);
		border: 1px solid var(--line);
		background: var(--bg);
		color: var(--fg);
		padding: 7px 4px;
		border-radius: 5px;
		font: 13px var(--sans);
		cursor: pointer;
	}
	.lang {
		margin-left: 14px;
		white-space: nowrap;
		font: 500 13px var(--mono);
		color: var(--muted);
		text-decoration: none;
	}
	.lang .on {
		color: var(--fg);
	}
	main {
		flex: 1;
	}
	footer {
		margin-top: 72px;
		padding-top: 18px;
		border-top: 1px solid var(--line);
		display: flex;
		gap: 20px;
		font: 400 12px var(--mono);
		color: var(--muted);
	}
	footer span {
		margin-right: auto;
	}
	@media (max-width: 540px) {
		header {
			flex-wrap: wrap;
			row-gap: 14px;
		}
		.mark img {
			width: min(178px, calc(100vw - 190px));
		}
		.lang {
			margin-left: auto;
		}
		select {
			order: 1;
			width: 100%;
			font-size: 16px;
		}
	}
	@media (max-width: 640px) {
		.wrap {
			padding: 24px 20px;
		}
	}
</style>
