import { GITHUB_TOKEN, GITHUB_USER, GITLAB_USER } from '$app/env/private';
import { parseGithub, parseGitlab } from './sources.ts';
import { saveActivity } from './store.ts';

const TIMEOUT = 20_000;
const EVERY = 6 * 60 * 60 * 1000;

const QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

async function github(login: string, token: string) {
	const to = new Date();
	// GitHub allows at most a year per query; the grid starts up to six days before that
	const from = new Date(to.getTime() - 365 * 86_400_000);
	const response = await fetch('https://api.github.com/graphql', {
		method: 'POST',
		headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
		body: JSON.stringify({
			query: QUERY,
			variables: { login, from: from.toISOString(), to: to.toISOString() }
		}),
		signal: AbortSignal.timeout(TIMEOUT)
	});
	if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
	return parseGithub(await response.json());
}

async function gitlab(user: string) {
	const response = await fetch(
		`https://gitlab.com/users/${encodeURIComponent(user)}/calendar.json`,
		{ signal: AbortSignal.timeout(TIMEOUT) }
	);
	if (!response.ok) throw new Error(`GitLab answered ${response.status}`);
	return parseGitlab(await response.json());
}

/** Fetches both calendars; a source that fails keeps its last good answer */
export async function refresh() {
	if (GITHUB_USER && GITHUB_TOKEN) {
		try {
			saveActivity({ github: await github(GITHUB_USER, GITHUB_TOKEN) });
		} catch (e) {
			console.error('activity: GitHub refresh failed:', (e as Error).message);
		}
	}
	if (GITLAB_USER) {
		try {
			saveActivity({ gitlab: await gitlab(GITLAB_USER) });
		} catch (e) {
			console.error('activity: GitLab refresh failed:', (e as Error).message);
		}
	}
}

/** On start and every six hours: the calendars change by the day, not by the minute */
export function startRefreshing() {
	void refresh();
	setInterval(() => void refresh(), EVERY).unref();
}
