<script lang="ts">
	import type { RepoNumbers } from '#lib/activity.ts';
	import type { Locale, Messages } from '#lib/i18n.ts';

	let { t, locale, numbers }: { t: Messages; locale: Locale; numbers?: RepoNumbers } = $props();

	const SLIDES = ['plan', 'shifts', 'driver'] as const;
	const EVERY = 5000;

	let current = $state(0);
	let picked = $state(false);
	let hovered = $state(false);
	function project(name: keyof Messages['projects'], file: string) {
		return { name, image: `/showcase/${file}.webp`, ...t.projects[name] };
	}
	const TECH = ['Java', 'Spring Boot', 'Vue', 'TypeScript', 'Capacitor', 'SQLite'].join(' · ');
	const projects = $derived([
		project('Office', 'office'),
		project('Dashboard', `pm25-${locale}`),
		project('Health', `health-${locale}`),
		project('Travel', `travel-${locale}`)
	] as const);
	let enlarged = $state<{ src: string; alt: string }>();
	let viewer: HTMLDialogElement;

	const COUNTS = ['releases', 'commits', 'tests'] as const;
	const number = $derived(new Intl.NumberFormat(t.numberLocale));
	const atLeast = (count: number) => `${number.format(Math.floor(count / 100) * 100)}+`;

	const src = (slide: (typeof SLIDES)[number]) => `/showcase/${slide}-${locale}.webp`;
	const preview = (slide: (typeof SLIDES)[number]) => `/showcase/${slide}-${locale}-small.webp`;

	$effect(() => {
		if (picked || hovered || enlarged) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const timer = setInterval(() => (current = (current + 1) % SLIDES.length), EVERY);
		return () => clearInterval(timer);
	});

	function pick(index: number) {
		current = index;
		picked = true;
	}

	function enlarge(event: MouseEvent & { currentTarget: HTMLAnchorElement }) {
		// A phone's screen is no wider than the preview: the link opens the picture itself, which can be pinched
		const newTab = event.metaKey || event.ctrlKey || event.shiftKey;
		if (newTab || matchMedia('(max-width: 640px)').matches) return;
		event.preventDefault();
		const link = event.currentTarget;
		enlarged = { src: link.href, alt: link.querySelector('img')!.alt };
		viewer.showModal();
	}
</script>

<section class="showcase" data-testid="showcase">
	<h2>{t.showcase}</h2>
	<div class="project">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			onpointerenter={() => (hovered = true)}
			onpointerleave={() => (hovered = false)}
			onfocusin={() => (hovered = true)}
			onfocusout={() => (hovered = false)}
		>
			<div class="stage">
				{#each SLIDES as slide, index (slide)}
					<a href={src(slide)} class:shown={index === current} onclick={enlarge}>
						<img src={preview(slide)} alt={t.showcaseSlides[slide]} width="1360" height="850" />
					</a>
				{/each}
			</div>
			<div class="tabs">
				{#each SLIDES as slide, index (slide)}
					<button aria-pressed={index === current} onclick={() => pick(index)}>
						{t.showcaseSlides[slide]}
					</button>
				{/each}
			</div>
		</div>
		<div class="about">
			{#each t.showcaseText as paragraph (paragraph)}<p>{paragraph}</p>{/each}
			<ul class="numbers">
				{#if numbers}
					{#each COUNTS as key (key)}
						<li><b>{atLeast(numbers[key])}</b> {t.showcaseCounts[key]}</li>
					{/each}
				{/if}
				<li><b>2</b> {t.showcaseApps}</li>
			</ul>
			<p class="tech" data-testid="tech">{TECH}</p>
		</div>
	</div>
</section>

<div class="projects">
	{#each projects as { name, image, title, text, alt } (name)}
		<section>
			<h2>{name}</h2>
			<a href={image} onclick={enlarge}>
				<img src={image} alt={`${name} · ${alt}`} width="1120" height="760" loading="lazy" />
			</a>
			<h3>{title}</h3>
			<p>{text}</p>
		</section>
	{/each}
</div>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={viewer} onclick={() => viewer.close()} onclose={() => (enlarged = undefined)}>
	{#if enlarged}
		<img src={enlarged.src} alt={enlarged.alt} />
	{/if}
</dialog>

<style>
	.showcase {
		margin-top: 88px;
	}
	h2 {
		font: 500 12px var(--mono);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--muted);
		margin-bottom: 20px;
	}
	.project {
		display: grid;
		grid-template-columns: min(56%, 560px) 1fr;
		gap: 40px;
		align-items: start;
	}
	.stage {
		position: relative;
		aspect-ratio: 1360 / 850;
		border: 1px solid var(--line);
		border-radius: 12px;
		overflow: hidden;
		background: #0a0a09;
	}
	.stage a {
		position: absolute;
		inset: 0;
		cursor: zoom-in;
		opacity: 0;
		visibility: hidden;
		transition:
			opacity 0.6s,
			visibility 0.6s;
	}
	.stage a.shown {
		opacity: 1;
		visibility: visible;
	}
	.stage img {
		display: block;
		width: 100%;
		height: 100%;
	}
	.tabs {
		display: flex;
		gap: 24px;
		margin-top: 14px;
	}
	.tabs button {
		font: 500 13px var(--mono);
		color: var(--muted);
		background: none;
		border: 0;
		border-bottom: 2px solid transparent;
		padding: 6px 0;
		cursor: pointer;
	}
	.tabs button:hover {
		color: var(--fg);
	}
	.tabs button[aria-pressed='true'] {
		color: var(--fg);
		border-color: var(--accent);
	}
	.about {
		display: grid;
		gap: 12px;
	}
	.about p {
		opacity: 0.86;
	}
	.numbers {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 32px;
		margin: 12px 0 0;
		padding: 0;
		list-style: none;
		font: 400 13px var(--mono);
		color: var(--muted);
	}
	.numbers b {
		font-weight: 500;
		color: var(--fg);
	}
	.projects {
		margin-top: 64px;
		border-top: 1px solid var(--line);
		padding-top: 48px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 48px 40px;
	}
	.projects a {
		display: block;
		cursor: zoom-in;
	}
	.projects img {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid var(--line);
		border-radius: 12px;
	}
	.projects h3 {
		font: 800 21px/1.25 var(--display);
		letter-spacing: -0.02em;
		margin: 18px 0 6px;
	}
	.projects p {
		font-size: 16px;
		opacity: 0.86;
	}
	p.tech {
		margin-top: 10px;
		font: 400 12px/1.6 var(--mono);
		color: var(--muted);
		opacity: 1;
	}
	dialog {
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		max-width: 94vw;
		max-height: 94vh;
		cursor: zoom-out;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.82);
	}
	dialog img {
		display: block;
		max-width: 94vw;
		max-height: 94vh;
		border-radius: 10px;
	}
	@media (max-width: 800px) {
		.project {
			grid-template-columns: 1fr;
			gap: 24px;
		}
	}
	@media (max-width: 640px) {
		.projects {
			grid-template-columns: 1fr;
			gap: 40px;
			margin-top: 44px;
			padding-top: 40px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.stage a {
			transition: none;
		}
	}
</style>
