<script lang="ts">
	import type { Calendar, Day } from '#lib/activity.ts';
	import type { Messages } from '#lib/i18n.ts';

	let { activity, t }: { activity: Calendar; t: Messages } = $props();

	const CELL = 15;
	const GAP = 3;
	const STEP = CELL + GAP;

	const number = $derived(new Intl.NumberFormat(t.numberLocale));
	const monthName = $derived(
		new Intl.DateTimeFormat(t.numberLocale, { month: 'short', timeZone: 'UTC' })
	);
	const dayName = $derived(
		new Intl.DateTimeFormat(t.dateLocale, {
			weekday: 'short',
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC'
		})
	);
	const contributions = $derived(number.format(activity.totals.contributions));
	const sessions = $derived(number.format(activity.totals.sessions));

	/** The hovered day and where its cell is on screen; the tip is fixed, so no scroll box clips it */
	let hover: { day: Day; x: number; y: number } | null = $state(null);
	let scroller: HTMLDivElement | undefined = $state();

	// On a narrow screen the grid scrolls; start at today's end, not a year ago
	$effect(() => {
		if (scroller) scroller.scrollLeft = scroller.scrollWidth;
	});

	/** One listener for the whole grid instead of 371 */
	function pointAt(event: PointerEvent) {
		const cell = (event.target as HTMLElement).dataset;
		if (cell.week === undefined) return;
		const week = Number(cell.week);
		const row = Number(cell.row);
		const day = activity.weeks[week]?.[row];
		const rect = (event.target as HTMLElement).getBoundingClientRect();
		const x = Math.min(Math.max(rect.left - 120, 8), window.innerWidth - 330);
		hover = day ? { day, x, y: rect.bottom + 8 } : null;
	}

	const summary = (day: Day) =>
		`${dayName.format(new Date(`${day.date}T00:00:00Z`))}: ${t.contributions(String(day.github + day.gitlab))}, ${t.sessions(String(day.claude + day.codex))}`;
</script>

<section class="activity">
	<div class="head">
		<h2 class="kicker">{t.activity}</h2>
		<p class="totals">
			<b>{contributions}</b>
			{t.contributions('').trim()} · <b>{sessions}</b>
			{t.sessions('').trim()}
		</p>
	</div>

	<div class="scroller" bind:this={scroller} onscroll={() => (hover = null)}>
		<div class="grid-wrap" style:--step="{STEP}px" style:--cell="{CELL}px">
			<div class="months" aria-hidden="true">
				{#each activity.months as label (label.week)}
					<span style:left="{label.week * STEP}px">
						{monthName.format(new Date(Date.UTC(2000, label.month, 1)))}
					</span>
				{/each}
			</div>
			<div class="body">
				<div class="days" aria-hidden="true">
					{#each t.weekdays as name, i (i)}<span>{name}</span>{/each}
				</div>
				<div
					class="grid"
					role="img"
					aria-label={t.gridLabel(contributions, sessions)}
					onpointerover={pointAt}
					onpointerleave={() => (hover = null)}
				>
					{#each activity.weeks as week, w (w)}
						{#each week as day, row (row)}
							{#if day}
								<i
									class="l{day.level}"
									class:hot={hover?.day === day}
									title={summary(day)}
									data-week={w}
									data-row={row}
								></i>
							{:else}
								<i class="empty"></i>
							{/if}
						{/each}
					{/each}
				</div>
			</div>
		</div>
	</div>

	{#if hover}
		<div class="tip" style:left="{hover.x}px" style:top="{hover.y}px">
			<b>{dayName.format(new Date(`${hover.day.date}T00:00:00Z`))}</b>
			{t.contributions(String(hover.day.github + hover.day.gitlab))}
			<span>GitHub {hover.day.github} · GitLab {hover.day.gitlab}</span><br />
			{t.sessions(String(hover.day.claude + hover.day.codex))}
			<span>Claude {hover.day.claude} · Codex {hover.day.codex}</span>
		</div>
	{/if}

	<div class="legend" aria-hidden="true">
		{t.less}
		{#each [0, 1, 2, 3, 4] as level (level)}<i class="l{level}"></i>{/each}
		{t.more}
	</div>
</section>

<style>
	.activity {
		margin-top: 88px;
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 8px 24px;
		margin-bottom: 14px;
	}
	.kicker {
		font: 500 12px var(--mono);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--muted);
	}
	.totals {
		font: 400 13px var(--mono);
		color: var(--muted);
	}
	.totals b {
		color: var(--fg);
		font-weight: 500;
	}
	.scroller {
		overflow-x: auto;
		scrollbar-width: none;
	}
	.grid-wrap {
		position: relative;
		width: max-content;
		padding-bottom: 4px;
	}
	.months {
		position: relative;
		height: 16px;
		margin-left: 32px;
		font: 400 11px var(--mono);
		color: var(--muted);
	}
	.months span {
		position: absolute;
		top: 0;
		white-space: nowrap;
	}
	.body {
		display: flex;
	}
	.days {
		/* Stays put while a narrow screen scrolls the weeks */
		position: sticky;
		left: 0;
		z-index: 1;
		background: var(--bg);
		display: grid;
		grid-template-rows: repeat(7, var(--cell));
		gap: 3px;
		width: 32px;
		padding-right: 6px;
		font: 400 11px/15px var(--mono);
		color: var(--muted);
	}
	.grid {
		display: grid;
		grid-auto-flow: column;
		grid-template-rows: repeat(7, var(--cell));
		grid-auto-columns: var(--cell);
		gap: 3px;
	}
	i {
		display: block;
		border-radius: 3px;
		background: var(--h0);
	}
	.l1 {
		background: var(--h1);
	}
	.l2 {
		background: var(--h2);
	}
	.l3 {
		background: var(--h3);
	}
	.l4 {
		background: var(--h4);
	}
	.empty {
		background: transparent;
	}
	.hot {
		outline: 2px solid var(--fg);
		outline-offset: 1px;
	}
	.tip {
		position: fixed;
		z-index: 1;
		pointer-events: none;
		background: var(--tip-bg);
		color: var(--tip-fg);
		border-radius: 8px;
		padding: 10px 12px;
		font: 400 12px/1.5 var(--mono);
		white-space: nowrap;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
	}
	.tip b {
		font-weight: 500;
		display: block;
		margin-bottom: 2px;
	}
	.tip span {
		opacity: 0.65;
	}
	.legend {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: 4px;
		margin-top: 12px;
		font: 400 11px var(--mono);
		color: var(--muted);
	}
	.legend i {
		width: 11px;
		height: 11px;
		border-radius: 2px;
	}
</style>
