# home

The homepage of hmmr dev LLC, live at [hmmr.dev](https://hmmr.dev): who is behind it, what has been built
lately, and a year of activity.

![The homepage in dark mode with the activity of the last 12 months](docs/screenshots/home.webp)

## What it does

- **One activity grid from four sources:** GitHub and GitLab contributions plus Claude Code and Codex
  working sessions.
- **Asks no third party for anything:** fonts are bundled, there is no tracking, and the only cookie
  remembers the language.
- **English and German**, picked from the browser, light and dark.
- **Current numbers by themselves:** the releases, commits and tests of Raxi are counted daily.

Built with SvelteKit (Svelte 5) and TypeScript, without a database: `DATA_DIR/activity.json` keeps the last
good answer of each source.

## Where the numbers come from

- **GitHub:** the GraphQL contribution calendar of `GITHUB_USER`, fetched on start and every 6 hours
  with `GITHUB_TOKEN` (fine-grained, no repository access needed). Private contributions count when
  the profile setting "Include private contributions" is on.
- **GitLab:** the public `gitlab.com/users/<GITLAB_USER>/calendar.json`, same schedule.
- **Claude Code and Codex:** only the laptop has them. `npm run ai-activity` counts the sessions
  with at least 3 typed prompts per local day (Claude from its prompt history `~/.claude/history.jsonl`,
  which goes back further than the session logs and also holds prompts sent with an image or
  mid-turn, plus the session logs for the desktop app, which does not write to that history; Codex from its session logs) and `PUT`s the counts to `/api/activity` with
  `AI_UPLOAD_TOKEN` (read from the macOS keychain, service `hmmr-home-ai-upload`). Nothing else leaves
  the machine: no prompts, projects or times. Claude Code deletes old logs, so the server keeps the
  days before the upload's first day.
- **Raxi's releases, commits and tests:** the same upload counts them in the Raxi repo next to this one
  (`../raxi`, its `origin/main`), so the server needs no access to that repo. The page rounds them down
  to the hundred.

An AI session counts as much as a contribution: most commits come out of those sessions, and the
five levels are quartiles of the active days, so a weighting would barely change the grid.

## Development

```bash
npm run dev                        # http://localhost:5173 (no fetching in dev)
npm run lint && npm run check && npm test && npm run e2e
npm run ai-activity -- --dry-run   # what the laptop would send
```

## Hosting

`compose.yml` joins the shared Traefik on my own server for `hmmr.dev` and `www.hmmr.dev`. `ops/release.sh X.Y.Z`
releases there and needs a private repo, so it won't run elsewhere.

## License

[MIT](LICENSE)
