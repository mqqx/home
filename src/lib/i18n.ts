export const LOCALES = ['en', 'de'] as const;
export type Locale = (typeof LOCALES)[number];

export const isLocale = (value: unknown): value is Locale =>
	(LOCALES as readonly unknown[]).includes(value);

/**
 * The language a request is answered in: the one picked with the switch (a cookie), else German
 * when the browser's first language is German, else English.
 */
export function pickLocale(saved: string | undefined, acceptLanguage: string | null): Locale {
	if (isLocale(saved)) return saved;
	const first = acceptLanguage?.split(',')[0]?.trim().toLowerCase() ?? '';
	return first === 'de' || first.startsWith('de-') ? 'de' : 'en';
}

const en = {
	title: 'hmmr.dev — software engineering',
	description:
		'hmmr dev LLC: distributed systems, Kubernetes and platform engineering, remote for clients anywhere.',
	kicker: 'hmmr dev LLC · Software engineering',
	headline: 'Distributed systems, Kubernetes and platform engineering.',
	lede: 'Fourteen years of building and running backend systems, from the service code down to the clusters it runs on. Most recently I led the backend of a building-data platform with more than 30 services; today I am digitalising a taxi company of over 50 people, AI-first. Remote, for clients anywhere.',
	links: { github: 'GitHub', gitlab: 'GitLab', linkedin: 'LinkedIn', email: 'Email' },
	activity: 'Activity · last 12 months',
	contributions: (n: string) => `${n} contributions`,
	sessions: (n: string) => `${n} AI sessions`,
	less: 'Less',
	more: 'More',
	weekdays: ['Mon', '', 'Wed', '', 'Fri', '', ''],
	gridLabel: (contributions: string, sessions: string) =>
		`Activity over the last 12 months: ${contributions} contributions and ${sessions} AI sessions`,
	legal: 'Legal notice',
	legalTitle: 'Legal notice',
	privacy: 'Privacy',
	controller: 'Responsible for this site',
	contact: 'Contact',
	back: 'Back',
	switchTo: 'Auf Deutsch',
	numberLocale: 'en-US',
	dateLocale: 'en-GB'
};

export type Messages = typeof en;

const de: Messages = {
	title: 'hmmr.dev — Softwareentwicklung',
	description:
		'hmmr dev LLC: verteilte Systeme, Kubernetes und Platform Engineering, remote für Kunden überall.',
	kicker: 'hmmr dev LLC · Softwareentwicklung',
	headline: 'Verteilte Systeme, Kubernetes und Platform Engineering.',
	lede: 'Seit vierzehn Jahren baue und betreibe ich Backend-Systeme, vom Service-Code bis zu den Clustern, auf denen er läuft. Zuletzt habe ich das Backend einer Gebäudedatenplattform mit über 30 Services geleitet; heute digitalisiere ich ein Taxiunternehmen mit über 50 Mitarbeitern, KI-first. Remote, für Kunden überall.',
	links: { github: 'GitHub', gitlab: 'GitLab', linkedin: 'LinkedIn', email: 'E-Mail' },
	activity: 'Aktivität · letzte 12 Monate',
	contributions: (n: string) => `${n} Beiträge`,
	sessions: (n: string) => `${n} KI-Sessions`,
	less: 'Weniger',
	more: 'Mehr',
	weekdays: ['Mo', '', 'Mi', '', 'Fr', '', ''],
	gridLabel: (contributions: string, sessions: string) =>
		`Aktivität der letzten 12 Monate: ${contributions} Beiträge und ${sessions} KI-Sessions`,
	legal: 'Impressum',
	legalTitle: 'Impressum',
	privacy: 'Datenschutz',
	controller: 'Verantwortlich',
	contact: 'Kontakt',
	back: 'Zurück',
	switchTo: 'In English',
	numberLocale: 'de-DE',
	dateLocale: 'de-DE'
};

export const messages = (locale: Locale): Messages => (locale === 'de' ? de : en);
