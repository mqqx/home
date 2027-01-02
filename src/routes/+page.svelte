<script lang="ts">
	import { getContext } from 'svelte';
	import Throwbacks from '#lib/components/Throwbacks.svelte';
	import Desktop from '#lib/components/Desktop.svelte';
	const exit = getContext<() => void>('exit');
	import GuestCounter from '#lib/components/GuestCounter.svelte';
	const currentEra = getContext<() => string>('era');
	import Heatmap from '#lib/components/Heatmap.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Showcase from '#lib/components/Showcase.svelte';
	import { messages } from '#lib/i18n.ts';
	import { EMAIL, LINKS } from '#lib/links.ts';

	let { data } = $props();
	const t = $derived(messages(data.locale));
</script>

{#if currentEra() === '1998'}<Desktop locale={data.locale} {exit}>
		{@render site()}
	</Desktop>{:else}{@render site()}{/if}
{#snippet site()}
	<section class="intro" data-testid="intro">
		<div class="welcome">
			★ {data.locale === 'de' ? 'Willkommen auf meiner Homepage' : 'Welcome to my homepage'} ★
		</div>
		<aside class="profile">
			<strong>Max</strong>
			<div class="avatar" aria-hidden="true">mx</div>
			hmmr.dev<br />Full-stack engineer<br /><a href={`mailto:${EMAIL}`}>{t.contactMe}</a>
		</aside>
		<h1>{t.headline}</h1>
		<div class="lede">
			{#each t.lede as paragraph (paragraph)}<p>{paragraph}</p>{/each}
		</div>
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
		<div class="badges">
			<a href={`mailto:${EMAIL}?subject=Guestbook`}>
				✎ {data.locale === 'de' ? 'Gästebuch per Mail' : 'Guestbook by email'}
			</a><span>★ HTML ★</span><span>800 × 600</span>
		</div>
		{#if currentEra() === '2001'}<GuestCounter german={data.locale === 'de'} />{/if}
		{#key currentEra()}{#if ['1995', '2001', '2007', '2012', '2016'].includes(currentEra())}<Throwbacks
					era={currentEra()}
					locale={data.locale}
				/>{/if}{/key}
	</section>

	<Heatmap activity={data.activity} {t} />

	<Showcase {t} locale={data.locale} numbers={data.raxi} />
{/snippet}

<style>
	.intro {
		padding-top: 96px;
	}
	h1 {
		font: 800 54px/1.02 var(--display);
		letter-spacing: -0.035em;
		margin-bottom: 28px;
		max-width: 24ch;
	}
	.lede {
		display: grid;
		gap: 14px;
		max-width: 66ch;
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
