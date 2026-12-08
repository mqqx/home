<script lang="ts">
	import Heatmap from '#lib/components/Heatmap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { messages } from '#lib/i18n.ts';
	import { LINKS } from '#lib/links.ts';

	let { data } = $props();
	const t = $derived(messages(data.locale));
</script>

<section class="intro">
	<p class="kicker">{t.kicker}</p>
	<h1>{t.headline}</h1>
	<p class="lede">{t.lede}</p>
	<nav class="links">
		{#each LINKS as link (link.name)}
			<a
				href={link.href}
				title={t.links[link.name]}
				aria-label={t.links[link.name]}
				rel={link.name === 'email' ? undefined : 'me noopener'}
			>
				<Icon name={link.name} />
			</a>
		{/each}
	</nav>
</section>

<Heatmap activity={data.activity} {t} />

<style>
	.intro {
		padding-top: 96px;
	}
	.kicker {
		font: 500 12px var(--mono);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--muted);
	}
	h1 {
		font: 800 54px/1.02 var(--display);
		letter-spacing: -0.035em;
		margin: 18px 0 28px;
		max-width: 19ch;
	}
	.lede {
		max-width: 60ch;
		opacity: 0.86;
	}
	.links {
		display: flex;
		gap: 10px;
		margin-top: 32px;
	}
	.links a {
		width: 42px;
		height: 42px;
		display: grid;
		place-items: center;
		border: 1px solid var(--line);
		border-radius: 10px;
	}
	.links a:hover {
		border-color: var(--muted);
	}
	@media (max-width: 640px) {
		.intro {
			padding-top: 56px;
		}
		h1 {
			font-size: 38px;
		}
	}
</style>
