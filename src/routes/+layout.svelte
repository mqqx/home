<script lang="ts">
	import '@fontsource/archivo/latin-800.css';
	import '@fontsource/ibm-plex-sans/latin-400.css';
	import '@fontsource/ibm-plex-mono/latin-400.css';
	import '@fontsource/ibm-plex-mono/latin-500.css';
	import { page } from '$app/state';
	import { messages } from '#lib/i18n.ts';

	let { data, children } = $props();
	const t = $derived(messages(data.locale));
	const other = $derived(data.locale === 'de' ? 'en' : 'de');
</script>

<svelte:head>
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
		<a class="mark" href="/">
			<picture>
				<source media="(prefers-color-scheme: light)" srcset="/brand/signature-light.svg" />
				<img src="/brand/signature-dark.svg" width="1005" height="238" alt="hmmr.dev" />
			</picture>
		</a>
		<a
			class="lang"
			href="/lang/{other}?back={encodeURIComponent(page.url.pathname)}"
			hreflang={other}
			title={t.switchTo}
			data-sveltekit-reload
		>
			<span class:on={data.locale === 'en'}>EN</span> /
			<span class:on={data.locale === 'de'}>DE</span>
		</a>
	</header>

	<main>{@render children()}</main>

	<footer>
		<span>© {new Date().getFullYear()} hmmr dev LLC</span>
		<a href="/legal">{t.legal}</a>
		<a href="/privacy">{t.privacy}</a>
	</footer>
</div>

<style>
	:global(:root) {
		--bg: #0f0f0d;
		--fg: #eeeae2;
		--muted: #8f8b82;
		--line: #2a2925;
		--h0: #1d1c19;
		--h1: #173a22;
		--h2: #1f6b37;
		--h3: #2ea44f;
		--h4: #4ade80;
		--accent: #4ade80;
		--tip-bg: #f2eee6;
		--tip-fg: #15140f;
		--sans: 'IBM Plex Sans', system-ui, sans-serif;
		--mono: 'IBM Plex Mono', ui-monospace, monospace;
		--display: 'Archivo', system-ui, sans-serif;
	}
	@media (prefers-color-scheme: light) {
		:global(:root) {
			--bg: #f6f3ec;
			--fg: #17160f;
			--muted: #6f6b61;
			--line: #ddd8cc;
			--h0: #e7e2d6;
			--h1: #b5e3c0;
			--h2: #6cc486;
			--h3: #2a9a4f;
			--h4: #146b32;
			--accent: #2a9a4f;
			--tip-bg: #17160f;
			--tip-fg: #f6f3ec;
		}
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
		justify-content: space-between;
		align-items: center;
	}
	.mark img {
		display: block;
		width: min(252px, calc(100vw - 120px));
		height: auto;
	}
	.lang {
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
	@media (max-width: 640px) {
		.wrap {
			padding: 24px 20px;
		}
	}
</style>
