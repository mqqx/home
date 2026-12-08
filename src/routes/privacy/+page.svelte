<script lang="ts">
	import { messages } from '#lib/i18n.ts';
	import { EMAIL } from '#lib/links.ts';
	import { privacy } from '#lib/privacy.ts';

	let { data } = $props();
	const t = $derived(messages(data.locale));
	const sections = $derived(privacy(data.locale));
</script>

<svelte:head>
	<title>{t.privacy} · hmmr.dev</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section>
	<h1>{t.privacy}</h1>
	<h2>{t.controller}</h2>
	<p>
		hmmr dev LLC
		{#each data.address as line (line)}<br />{line}{/each}
		<br /><a href="mailto:{EMAIL}">{EMAIL}</a>
	</p>
	{#each sections as section (section.heading)}
		<h2>{section.heading}</h2>
		{#each section.text as paragraph (paragraph)}<p>{paragraph}</p>{/each}
	{/each}
	<p class="back"><a href="/">← {t.back}</a></p>
</section>

<style>
	section {
		padding-top: 96px;
		max-width: 64ch;
	}
	h1 {
		font: 800 40px/1.1 var(--display);
		letter-spacing: -0.03em;
		margin-bottom: 12px;
	}
	h2 {
		font: 700 18px/1.3 var(--display);
		margin-top: 32px;
		margin-bottom: 8px;
	}
	p + p {
		margin-top: 12px;
	}
	.back {
		margin-top: 32px;
	}
</style>
