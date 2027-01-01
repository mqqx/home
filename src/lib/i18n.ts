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
	lede: [
		'I’m Maximilian Hammer, a senior full-stack engineer. I build and run software that businesses depend on, from platforms serving millions to complete products I take from first idea to production.',
		'Today I digitalise entire businesses, directing AI agents to deliver what used to take a whole team. The latest example is Raxi, which a taxi company runs its daily operations on, from dispatch to billing.',
		'Behind that are fourteen years of engineering: I built self-service portals for regional energy providers, worked on a multi-tenant credit-card platform for 2.5 million cardholders, and led the end-to-end overhaul of a building-data platform with 30+ services. Available for freelance projects, remote.'
	],
	projects: {
		Office: {
			title: 'Time tracking and invoicing',
			text: 'Turn recorded hours into ZUGFeRD invoices and download XRechnung files for clients who need them.',
			alt: 'Time entries for a project workday'
		},
		Dashboard: {
			title: 'Air quality',
			text: 'Compare daily PM2.5 levels in your chosen cities over the past year. See what percentage of days exceeded 15, 25 and 35 µg/m³.',
			alt: 'Daily PM2.5 heatmaps for Bangkok, Phuket, Munich and Nuremberg'
		},
		Health: {
			title: 'Health records',
			text: 'Review checkup results alongside years of Apple Health data on sleep, activity and resting heart rate.',
			alt: 'Example activity, sleep and pulse trends'
		},
		Travel: {
			title: 'Interactive travel map',
			text: 'Mark places you’ve lived, visited or want to see. Compare your globe with a friend’s or replay a journey.',
			alt: 'Interactive globe with 18 countries visited'
		}
	},
	showcase: 'Raxi · dispatch for taxi companies',
	showcaseText: [
		'Dispatch, shift planning and billing in one place, plus the app drivers use on every trip. In daily use at a taxi company.',
		'Raxi connects taximeters, a dispatch platform and a public-transport booking system. Changes show up in near real time, without anyone typing them in twice.',
		'Designed, built and run by me, at the pace of a team. I set the architecture and direct AI agents through the implementation, constrained by a strict harness including a full test suite.'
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
	lede: [
		'Ich bin Maximilian Hammer, Senior Full-Stack-Entwickler. Ich baue und betreibe Software, auf die Unternehmen angewiesen sind, von Plattformen für Millionen Nutzer bis zu kompletten Produkten, die ich von der ersten Idee in den Betrieb bringe.',
		'Heute digitalisiere ich ganze Unternehmen und steuere dabei KI-Agenten, die umsetzen, wofür es früher ein ganzes Team brauchte. Jüngstes Beispiel ist Raxi: Damit steuert ein Taxiunternehmen sein Tagesgeschäft, von der Disposition bis zur Abrechnung.',
		'Dahinter stehen vierzehn Jahre Erfahrung: Ich habe Self-Service-Portale für regionale Energieversorger entwickelt, an einer mandantenfähigen Kreditkarten-Plattform für 2,5 Millionen Karteninhaber gearbeitet und die technische Neuaufstellung einer Gebäudedatenplattform mit über 30 Services geleitet. Verfügbar für freiberufliche Projekte, remote.'
	],
	projects: {
		Office: {
			title: 'Zeiterfassung und Rechnungen',
			text: 'Aus erfassten Stunden entstehen ZUGFeRD-Rechnungen. Bei Bedarf steht auch eine XRechnung zum Download bereit.',
			alt: 'Zeiteinträge eines Arbeitstags'
		},
		Dashboard: {
			title: 'Luftqualität',
			text: 'Vergleiche die PM2,5-Tageswerte ausgewählter Städte im letzten Jahr. An wie viel Prozent der Tage lagen sie über 15, 25 und 35 µg/m³?',
			alt: 'Tägliche PM2,5-Werte für Bangkok, Phuket, München und Nürnberg'
		},
		Health: {
			title: 'Gesundheitsdaten',
			text: 'Untersuchungsergebnisse nachlesen und über Jahre verfolgen, wie sich Schlaf, Bewegung und Ruhepuls laut Apple Health entwickeln.',
			alt: 'Beispielverläufe für Bewegung, Schlaf und Puls'
		},
		Travel: {
			title: 'Interaktive Reisekarte',
			text: 'Wohnorte, besuchte Länder und Reiseziele markieren, den Globus mit Freunden vergleichen und Reisen nachspielen.',
			alt: 'Globus mit 18 besuchten Ländern'
		}
	},
	showcase: 'Raxi · Disposition für Taxiunternehmen',
	showcaseText: [
		'Disposition, Schichtplanung und Abrechnung an einem Ort, dazu die App, mit der die Fahrer jede Fahrt abwickeln. Täglich im Einsatz bei einem Taxiunternehmen.',
		'Raxi verbindet Taxameter, eine Dispositionsplattform und ein Buchungssystem des öffentlichen Nahverkehrs. Änderungen erscheinen nahezu in Echtzeit, ohne dass jemand etwas doppelt eintippt.',
		'Von mir entworfen, gebaut und betrieben, im Tempo eines Teams. Ich gebe die Architektur vor und steuere KI-Agenten durch die Umsetzung, in einem streng abgesicherten Rahmen mit vollständiger Testsuite.'
	],
	showcaseCounts: { releases: 'Releases', commits: 'Commits', tests: 'Tests' },
	showcaseApps: 'Android-Apps bei Google Play',
	showcaseSlides: { plan: 'Tagesplan', shifts: 'Schichtplan', driver: 'Raxi Fahrer' },
	contactMe: 'Kontakt',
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
