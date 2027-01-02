<script lang="ts">
	import { onMount } from 'svelte';
	import type { Book } from '#lib/book.ts';
	let { de }: { de: boolean } = $props();
	let book = $state<Book>({ entries: [], votes: [0, 0, 0, 0] });
	let name = $state(''),
		message = $state(''),
		url = $state(''),
		color = $state(0),
		busy = $state(false),
		problem = $state(''),
		voted = $state(false);
	const palette = ['#003fb3', '#9b006b', '#006a3d', '#992800'];
	const options = $derived(
		de
			? ['Super', 'Mega', 'Weltklasse', 'Meine Startseite!']
			: ['Great', 'Amazing', 'World class', 'My new homepage!']
	);
	async function update(data?: object) {
		busy = true;
		problem = '';
		try {
			const r = await fetch(
				'/api/book',
				data
					? {
							method: 'POST',
							headers: { 'content-type': 'application/json' },
							body: JSON.stringify(data)
						}
					: {}
			);
			if (!r.ok) throw Error();
			book = await r.json();
			if (data && 'vote' in data) voted = true;
			else if (data) message = '';
		} catch {
			problem = de
				? 'Bitte Eingaben prüfen und in ein paar Sekunden erneut versuchen.'
				: 'Check your input and try again in a few seconds.';
		} finally {
			busy = false;
		}
	}
	onMount(() => {
		void update();
	});
</script>

<div class="book">
	<details>
		<summary>
			✎ <span>{de ? 'Ins Gästebuch schreiben' : 'Sign guestbook'}</span> ({book.entries.length})
		</summary>
		<form
			onsubmit={(e) => {
				e.preventDefault();
				void update({ name, message, url, color });
			}}
		>
			<input
				required
				maxlength="28"
				bind:value={name}
				placeholder={de ? 'Spitzname' : 'Nickname'}
			/>
			<input
				type="url"
				pattern="https://.*"
				bind:value={url}
				maxlength="180"
				placeholder="https://… (optional)"
			/>
			<textarea
				required
				maxlength="320"
				bind:value={message}
				style:color={palette[color]}
				placeholder={de ? 'Deine Nachricht' : 'Your message'}></textarea>
			<div>
				{#each ['😎', '❤️', '🤘', '💾'] as face}<button
						type="button"
						onclick={() => (message = (message + face).slice(0, 320))}
					>
						{face}
					</button>{/each}
				{#each palette as ink, i}<button
						type="button"
						aria-pressed={color === i}
						onclick={() => (color = i)}
						style:color={ink}
					>
						Aa
					</button>{/each}
			</div>
			<small>
				{de
					? 'Alle Angaben sind öffentlich. Die letzten 50 Einträge bleiben sichtbar.'
					: 'Everything you enter is public. We keep the latest 50 entries.'}
			</small>
			<button disabled={busy}>{de ? 'Veröffentlichen' : 'Publish'}</button>
		</form>
		{#each book.entries as entry}
			<article style:color={palette[entry.color]}>
				{#if entry.at < Date.UTC(2002, 0)}<small>
						★ {de ? 'Beispieleintrag' : 'Sample entry'} ·
					</small>{/if}<b>{entry.name}</b> · {new Date(entry.at).toLocaleDateString(
					de ? 'de' : 'en'
				)}
				{#if entry.url}<a href={entry.url} rel="nofollow ugc noreferrer" target="_blank">
						{new URL(entry.url).hostname} ↗
					</a>{/if}
				<p>{entry.message}</p>
			</article>
		{/each}
	</details>
	<details>
		<summary>{de ? 'Wie gefällt dir meine Homepage?' : 'How do you like my homepage?'}</summary>
		{#each options as option, i}<button
				disabled={busy || voted}
				onclick={() => update({ vote: i })}
			>
				{option} ({book.votes[i]})
			</button>{/each}
	</details>
	{#if problem}<p role="alert">{problem}</p>{/if}
</div>

<style>
	.book {
		margin: 10px auto;
		max-width: 540px;
	}
	summary {
		cursor: pointer;
		text-decoration: underline;
		font-weight: bold;
	}
	form {
		display: grid;
		gap: 6px;
	}
	article,
	form {
		background: #fffde5;
		color: navy;
		border: 3px ridge silver;
		padding: 10px;
		margin: 6px 0;
		color-scheme: light;
		overflow-wrap: anywhere;
	}
	article {
		text-align: left;
	}
	input,
	textarea,
	button {
		font: 15px Arial;
		padding: 5px;
		min-width: 0;
	}
	textarea {
		height: 70px;
	}
	button {
		cursor: pointer;
		margin: 2px;
		background: silver;
		color: black;
		border: 3px outset white;
	}
	button[aria-pressed='true'] {
		border-style: inset;
	}
	p {
		white-space: pre-wrap;
	}
</style>
