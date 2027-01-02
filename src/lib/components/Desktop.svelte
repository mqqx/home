<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { messages, type Locale } from '#lib/i18n.ts';
	let { locale, children, exit }: { locale: Locale; children: Snippet; exit: () => void } =
		$props();
	const de = $derived(locale === 'de'),
		t = $derived(messages(locale));
	const apps = ['Office', 'Dashboard', 'Health', 'Travel'] as const;
	const names = $derived({
		home: 'hmmr.dev',
		Raxi: 'Raxi',
		Office: 'Office',
		Dashboard: 'Dashboard',
		Health: 'Health',
		Travel: 'Travel',
		bin: de ? 'Papierkorb' : 'Recycle Bin',
		notes: de ? 'Notizen' : 'Notepad'
	});
	type Id = keyof typeof names;
	const ids: Id[] = ['home', 'Raxi', ...apps, 'bin', 'notes'];
	const scrap = [
		[
			'CoffeeChain',
			'☕',
			'Blockchain for coffee breaks. Proof of work was a problem.',
			'Blockchain für Kaffeepausen. Der Arbeitsnachweis war ein Problem.'
		],
		[
			'Final_Final_v9.zip',
			'▤',
			'A version control system based on filenames.',
			'Versionsverwaltung mit Dateinamen.'
		],
		[
			'Standup.exe',
			'◷',
			'Scheduled a meeting to decide if we needed a meeting.',
			'Plante ein Meeting, um zu klären, ob wir ein Meeting brauchen.'
		]
	];
	let restored = $state<string[]>([]),
		menu = $state(false),
		clock = $state(''),
		notes = $state('');
	let area: HTMLDivElement;
	let next = 2;
	function frame(id: Id, x = 0, y = 0) {
		return { id, x, y, z: next++, mini: false, max: false };
	}
	type Frame = ReturnType<typeof frame>;
	let windows = $state([frame('home')]);
	let active = $derived(windows.filter((w) => !w.mini).sort((a, b) => b.z - a.z)[0]);
	function focus(w: Frame) {
		w.z = next++;
		w.mini = false;
		menu = false;
	}
	function open(id: Id) {
		let w = windows.find((w) => w.id === id);
		if (w) focus(w);
		else {
			const n = windows.length % 5;
			windows.push(
				frame(
					id,
					Math.min(30 + n * 22, Math.max(0, area.clientWidth - 750)),
					Math.min(24 + n * 22, Math.max(0, area.clientHeight - 350))
				)
			);
			menu = false;
		}
	}
	function drag(e: PointerEvent, w: Frame) {
		if (w.max || e.button !== 0 || area.clientWidth <= 650) return;
		const el = e.currentTarget as HTMLElement;
		el.setPointerCapture(e.pointerId);
		const box = el.closest('.window') as HTMLElement;
		const x = e.clientX - box.offsetLeft + 100,
			y = e.clientY - box.offsetTop + 12;
		el.onpointermove = (p) => {
			if (el.hasPointerCapture(p.pointerId)) {
				w.x = Math.min(area.clientWidth - box.offsetWidth - 100, Math.max(-90, p.clientX - x));
				w.y = Math.min(area.clientHeight - 200, Math.max(-10, p.clientY - y));
			}
		};
		el.onlostpointercapture = () => (el.onpointermove = null);
	}
	function projectFile(id: Id) {
		return id === 'Raxi'
			? 'plan-' + locale
			: id === 'Office'
				? 'office'
				: (id === 'Dashboard' ? 'pm25' : id.toLowerCase()) + '-' + locale;
	}
	function time() {
		clock = new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
	}
	onMount(() => {
		time();
		const timer = setInterval(time, 10000);
		return () => clearInterval(timer);
	});
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') menu = false;
	}}
	onresize={() =>
		windows.forEach((w) => {
			w.x = w.y = 0;
		})}
/>
{#snippet icon(id: Id)}
	<svg
		width="36"
		height="36"
		viewBox="0 0 32 32"
		shape-rendering="crispEdges"
		aria-hidden="true"
		stroke="#111"
	>
		{#if id === 'home'}
			<path fill="#bbb" d="M4 2H28V22H4ZM12 22H20V26H12ZM6 26H26V29H6Z" /><path
				fill="#038d91"
				d="M7 5H25V18H7Z"
			/><path stroke="white" fill="none" d="M9 8l4 3-4 3m6 0h6" />
		{:else if id === 'bin'}
			<path fill="#dadada" d="M6 7h21l-3 22H9Z" /><path
				fill="white"
				d="M4 5h24v4H4ZM12 2h8v3h-8Z"
			/><path
				fill="none"
				stroke="#008461"
				stroke-width="2"
				d="m12 17 4-5 5 7m0 1-2 3h-7l-2-4m0 3v-4h4"
			/>
		{:else if id === 'notes'}
			<path fill="#fffbbb" d="M5 4h22v25H5Z" /><path
				stroke="#385cab"
				d="M7 9h18M7 13h18M7 17h18M7 21h14"
			/><path stroke-width="3" d="M9 2v5M16 2v5M23 2v5" />
		{:else}
			<path fill="#ffbc32" d="M2 6h12l3 4h12v16H2Z" /><path fill="#fff" d="M8 5h15v15H8Z" /><path
				stroke="#3459b3"
				d="M10 8h11M10 11h8"
			/><path fill="#ffe77c" d="M2 27l4-13h25l-4 13Z" /><path stroke="white" d="M4 25l3-10h22" />
		{/if}
	</svg>
{/snippet}
<div class="desktop">
	<div class="area" bind:this={area}>
		<div class="icons">
			{#each ids as id}<button onclick={() => open(id)}>
					{@render icon(id)}{names[id]}
				</button>{/each}
		</div>
		{#each windows as w (w.id)}
			{@render windowFrame(w, w.id)}
		{/each}
		{#snippet windowFrame(w: Frame, id: Id)}
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class={['window', { mainwin: id === 'home', max: w.max }]}
				hidden={w.mini}
				data-window={id}
				style:z-index={w.z}
				style:--x={w.x + 'px'}
				style:--y={w.y + 'px'}
				onpointerdown={() => focus(w)}
				onfocusin={() => {
					if (active !== w) focus(w);
				}}
			>
				<div class={['title', { active: active === w }]}>
					<button
						class="drag"
						onpointerdown={(e) => drag(e, w)}
						ondblclick={() => (w.max = !w.max)}
					>
						{@render icon(id)}{names[id]}
					</button>
					<button title={de ? 'Minimieren' : 'Minimize'} onclick={() => (w.mini = true)}>_</button>
					<button title={de ? 'Größe ändern' : 'Toggle size'} onclick={() => (w.max = !w.max)}>
						{w.max ? '❐' : '□'}
					</button>
					<button
						title={de ? 'Schließen' : 'Close'}
						onclick={() => (windows = windows.filter((other) => other !== w))}
					>
						×
					</button>
				</div>
				<div class="pane">
					{#if id === 'home'}{@render children()}
					{:else if id === 'bin'}
						<p>{de ? 'Aufgegebene Nebenprojekte' : 'Abandoned side projects'}</p>
						{#each scrap.filter((row) => !restored.includes(row[0])) as row}
							<article>
								<b>{row[1]} {row[0]}</b>
								<p>{row[de ? 3 : 2]}</p>
								<button onclick={() => restored.push(row[0])}>
									{de ? 'Wiederherstellen' : 'Restore'}
								</button>
							</article>
						{:else}<p>{de ? 'Papierkorb ist leer.' : 'Recycle Bin is empty.'}</p>{/each}
					{:else if id === 'notes'}
						<textarea
							aria-label={names.notes}
							bind:value={notes}
							placeholder={de ? 'Bis zum Neuladen…' : 'Until you reload…'}></textarea>
					{:else}
						<h2>{id === 'Raxi' ? t.showcase : t.projects[id].title}</h2>
						<img
							src={'/showcase/' + projectFile(id) + '.webp'}
							alt={id === 'Raxi' ? t.showcaseSlides.plan : t.projects[id].alt}
						/>
						<p>{id === 'Raxi' ? t.showcaseText[0] : t.projects[id].text}</p>
					{/if}
				</div>
				<div class="status">
					{id === 'bin'
						? scrap.length - restored.length + ' ' + (de ? 'Objekte' : 'objects')
						: de
							? 'Bereit'
							: 'Ready'}
				</div>
			</div>
		{/snippet}
		{#each restored as name, i}<button
				class="recovered"
				style:top={12 + i * 45 + 'px'}
				onclick={() => {
					restored = restored.filter((n) => n !== name);
					open('bin');
				}}
			>
				↩ {name}
			</button>{/each}
	</div>
	{#if menu}<div class="startmenu">
			<strong>hmmr <i>98</i></strong>
			<div>
				{#each ids as id}<button onclick={() => open(id)}>
						{@render icon(id)}{names[id]}
					</button>{/each}
				<button onclick={exit}>⏻ {de ? 'Zurück nach heute' : 'Back to today'}</button>
			</div>
		</div>{/if}
	<div class="tasks">
		<button class="start" aria-expanded={menu} onclick={() => (menu = !menu)}><i></i>Start</button>
		<div>
			{#each windows as w}<button
					class={{ pressed: active === w }}
					onclick={() => {
						if (active === w) w.mini = true;
						else focus(w);
					}}
				>
					{names[w.id]}
				</button>{/each}
		</div>
		<time>{clock}</time>
	</div>
</div>

<style>
	.desktop {
		height: 100%;
		position: relative;
		font:
			14px/1.35 Tahoma,
			Arial,
			sans-serif;
		color: #101010;
		isolation: isolate;
	}
	.area {
		position: absolute;
		inset: 0 0 42px;
		overflow: hidden;
		isolation: isolate;
	}
	button,
	.window,
	.tasks,
	.startmenu {
		color: #111;
		font: inherit;
		background: #c6c6c6;
		border: 2px outset #eee;
		border-radius: 0;
	}
	button {
		cursor: pointer;
		padding: 4px 9px;
	}
	button:active,
	.pressed {
		border-style: inset;
		background: #e6e6e6;
	}
	.icons {
		display: grid;
		gap: 6px;
		width: 94px;
		max-height: 100%;
		overflow: auto;
		padding: 8px 0;
	}
	.icons button {
		color: white;
		text-shadow: 1px 1px #111;
		background: none;
		border: 1px solid transparent;
		font-size: 12px;
		padding: 4px;
	}
	.icons button:hover,
	.icons button:focus {
		background: #000080;
		border: 1px dotted white;
	}
	svg {
		display: block;
		margin: auto;
	}
	.window {
		position: absolute;
		top: clamp(0px, 12px + var(--y), 100% - 85px);
		left: clamp(0px, 100px + var(--x), 100% - var(--width));
		--width: min(650px, 100% - 126px);
		width: var(--width);
		height: min(540px, 100% - 20px - max(0px, var(--y)));
		padding: 2px;
		box-shadow: 2px 2px #111;
		display: flex;
		flex-direction: column;
	}
	.window[hidden] {
		display: none;
	}
	.mainwin {
		--width: min(920px, 100% - 150px);
		height: calc(100% - 20px - max(0px, var(--y)));
	}
	.max {
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.title,
	.tasks,
	.startmenu,
	.drag,
	.start,
	.tasks > div,
	.startmenu button {
		display: flex;
		align-items: center;
		gap: 4px;
	}
	.title {
		background: #666;
		padding: 3px;
	}
	.active {
		background: linear-gradient(90deg, #000079, #2377b7);
	}
	.title button {
		padding: 0;
		width: 23px;
		height: 23px;
		font: bold 17px Arial;
	}
	.title .drag {
		flex: 1;
		background: none;
		border: none;
		color: white;
		font:
			bold 14px Tahoma,
			Arial;
		touch-action: none;
		cursor: move;
		user-select: none;
	}
	.drag svg {
		width: 22px;
		height: 22px;
		margin: 0;
	}
	.pane {
		flex: 1;
		overflow: auto;
		background: var(--bg);
		color: var(--fg);
		padding: 18px;
		border: 2px inset silver;
		margin: 4px 0;
	}
	.pane img,
	textarea {
		width: 100%;
		margin: 10px 0;
	}
	textarea {
		height: 90%;
		font: 16px monospace;
	}
	.status,
	time {
		padding: 2px 6px;
		border: 1px inset white;
		font-size: 12px;
		white-space: nowrap;
	}
	article {
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
	}
	article p {
		margin: 5px 0;
	}
	.tasks {
		position: absolute;
		bottom: 0;
		height: 42px;
		width: 100%;
		padding: 3px;
	}
	.tasks > div {
		flex: 1;
		overflow: auto;
	}
	.tasks button {
		white-space: nowrap;
	}
	.start,
	.pressed {
		font-weight: bold;
	}
	.start i {
		width: 16px;
		height: 16px;
		background: conic-gradient(#15963b 25%, #ffdf34 0 50%, #1541aa 0 75%, #ea4127 0);
		transform: skew(-12deg);
	}
	.startmenu {
		position: absolute;
		bottom: 41px;
		max-height: calc(100% - 42px);
		overflow: auto;
		align-items: stretch;
	}
	.startmenu strong {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		font: bold 23px Arial;
		letter-spacing: 1px;
		background: #000079;
		color: white;
		padding: 7px;
	}
	.startmenu button {
		width: 200px;
		border: 0;
		gap: 12px;
	}
	.startmenu button:hover,
	.startmenu button:focus {
		background: navy;
		color: white;
	}
	.startmenu svg {
		margin: 0;
		width: 28px;
		height: 28px;
	}
	.recovered {
		position: absolute;
		right: 4px;
	}
	@media (max-width: 650px) {
		.window {
			inset: 0;
			width: 100%;
			height: 100%;
		}
		.drag {
			touch-action: auto;
		}
		.pane {
			padding: 10px;
		}
		.tasks button {
			font-size: 13px;
		}
	}
</style>
