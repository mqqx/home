<script lang="ts">
	import Heatmap from '#lib/components/Heatmap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Showcase from '#lib/components/Showcase.svelte';
	import { messages } from '#lib/i18n.ts';
	import { EMAIL, LINKS } from '#lib/links.ts';

	let { data } = $props();
	const t = $derived(messages(data.locale));
</script>

<section class="intro">
	<p class="kicker">{t.kicker}</p>
	<h1>{t.headline}</h1>
	<p class="lede">{t.lede}</p>
	<nav class="links">
		<a class="contact" href={`mailto:${EMAIL}`}><Icon name="email" />{t.contactMe}</a>
		{#each LINKS as link (link.name)}
			<a
				href={link.href}
				title={t.links[link.name]}
				aria-label={t.links[link.name]}
				rel="me noopener"
			>
				<Icon name={link.name} />
			</a>
		{/each}
	</nav>
</section>

<Heatmap activity={data.activity} {t} />

<Showcase {t} locale={data.locale} numbers={data.raxi} />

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
		max-width: 24ch;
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
	.links .contact {
		width: auto;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 0 16px;
		font-weight: 500;
		text-decoration: none;
		color: var(--bg);
		background: var(--fg);
		border-color: var(--fg);
	}
	.links a:hover {
		border-color: var(--muted);
	}
	.links .contact:hover {
		opacity: 0.88;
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
