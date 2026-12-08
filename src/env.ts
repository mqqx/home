import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => (value ? value : undefined);
/** Unset means the default; set but empty turns the source off (the browser tests do) */
const withDefault = (fallback: string) => (value: string | undefined) =>
	value === undefined ? fallback : value || undefined;

export const variables = defineEnvVars({
	DATA_DIR: {
		description: 'Directory for activity.json, the fetched and uploaded counts',
		schema: (value) => value || './data'
	},
	GITHUB_USER: {
		description: 'GitHub login whose contribution calendar is shown; empty turns GitHub off',
		schema: withDefault('mqqx')
	},
	GITHUB_TOKEN: {
		description:
			'GitHub token for the GraphQL API (fine-grained, no repository access needed); without it GitHub is skipped',
		schema: optional
	},
	GITLAB_USER: {
		description: 'GitLab.com username whose public calendar is shown; empty turns GitLab off',
		schema: withDefault('mqqx')
	},
	AI_UPLOAD_TOKEN: {
		description:
			'Bearer token scripts/ai-activity.ts sends with the AI session counts; unset refuses uploads',
		schema: optional
	},
	LEGAL_REGISTRATION: {
		description:
			'Legal form and registration for the legal notice, e.g. "Limited liability company, registered in …"',
		schema: optional
	},
	LEGAL_ADDRESS: {
		description: 'Postal address for the legal notice, lines separated by |',
		schema: optional
	}
});
