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
	description: 'hmmr dev LLC: building and running software, remote for clients anywhere.',
	headline: 'Software that carries real load.',
	lede: 'Fourteen years of building, releasing and running software, from a credit-card platform for 2.5 million cardholders to a building-data platform with more than 30 services. Today I digitalise businesses. Remote, for clients anywhere.',
	showcase: 'Raxi · dispatch for taxi companies',
	showcaseText: [
		'Dispatch, shift planning and billing for taxi companies, plus the app their drivers use on every trip.',
		'Designed, built and run by me since July 2026, using agentic engineering.'
	],
	showcaseCounts: { releases: 'releases', commits: 'commits', tests: 'tests' },
	showcaseApps: 'Android apps on Google Play',
	showcaseSlides: { plan: 'Day plan', shifts: 'Shift plan', driver: 'Driver app' },
	contactMe: 'Get in touch',
	links: { github: 'GitHub', gitlab: 'GitLab', linkedin: 'LinkedIn' },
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
	lightMode: 'Switch to light mode',
	darkMode: 'Switch to dark mode',
	numberLocale: 'en-US',
	dateLocale: 'en-GB'
};

export type Messages = typeof en;

const de: Messages = {
	title: 'hmmr.dev — Softwareentwicklung',
	description: 'hmmr dev LLC: Software bauen und betreiben, remote für Kunden überall.',
	headline: 'Software mit Substanz.',
	lede: 'Seit vierzehn Jahren entwickle, veröffentliche und betreibe ich Software, von einer Kreditkarten-Plattform für 2,5 Millionen Karteninhaber bis zu einer Gebäudedatenplattform mit über 30 Services. Heute digitalisiere ich Unternehmen. Remote, für Kunden überall.',
	showcase: 'Raxi · Disposition für Taxiunternehmen',
	showcaseText: [
		'Disposition, Schichtplanung und Abrechnung für Taxiunternehmen, dazu die App, mit der die Fahrer jede Fahrt abwickeln.',
		'Seit Juli 2026 von mir entworfen, gebaut und betrieben, mit Agentic Engineering.'
	],
	showcaseCounts: { releases: 'Releases', commits: 'Commits', tests: 'Tests' },
	showcaseApps: 'Android-Apps bei Google Play',
	showcaseSlides: { plan: 'Tagesplan', shifts: 'Schichtplan', driver: 'Raxi Fahrer' },
	contactMe: 'Kontakt aufnehmen',
	links: { github: 'GitHub', gitlab: 'GitLab', linkedin: 'LinkedIn' },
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
	lightMode: 'Hellen Modus aktivieren',
	darkMode: 'Dunklen Modus aktivieren',
	numberLocale: 'de-DE',
	dateLocale: 'de-DE'
};

export const messages = (locale: Locale): Messages => (locale === 'de' ? de : en);
