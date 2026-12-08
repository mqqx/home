<script lang="ts">
	import { messages } from '#lib/i18n.ts';
	import { EMAIL } from '#lib/links.ts';

	let { data } = $props();
	const t = $derived(messages(data.locale));
</script>

<svelte:head>
	<title>{t.legalTitle} · hmmr.dev</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<section>
	<h1>{t.legalTitle}</h1>
	<p>
		<strong>hmmr dev LLC</strong>
		{#if data.registration}<br />{data.registration}{/if}
		{#each data.address as line (line)}<br />{line}{/each}
	</p>
	<p>{t.contact}: <a href="mailto:{EMAIL}">{EMAIL}</a></p>
	<p><a href="/">← {t.back}</a></p>
</section>

<style>
	section {
		padding-top: 96px;
		max-width: 58ch;
	}
	h1 {
		font: 800 40px/1.1 var(--display);
		letter-spacing: -0.03em;
		margin-bottom: 28px;
	}
	p + p {
		margin-top: 16px;
	}
</style>
