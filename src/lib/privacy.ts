import type { Locale } from './i18n.ts';

type Section = { heading: string; text: string[] };

const en: Section[] = [
	{
		heading: 'What happens when you visit',
		text: [
			'The site runs on a server of Hetzner Online GmbH in Nuremberg, Germany. Requests reach it through Cloudflare, Inc., which protects and speeds up the site and may process your request outside the EU; Cloudflare is certified under the EU-US Data Privacy Framework.',
			'To deliver the page and keep the server safe, the server logs each request: IP address, time, page, browser and status. These logs are deleted automatically after about six months at the latest. Legal basis: legitimate interest in running the site securely (Art. 6(1)(f) GDPR).'
		]
	},
	{
		heading: 'Cookies',
		text: [
			'The only cookie is "locale", set when you switch the language, so the site remembers your choice. It holds nothing but "en" or "de" and expires after about a year. There is no tracking, no analytics and no content loaded from other sites; the fonts come from this server.'
		]
	},
	{
		heading: 'Email',
		text: [
			'If you write to the email address above, your message and address are used only to answer you and are deleted once they are no longer needed.'
		]
	},
	{
		heading: 'Your rights',
		text: [
			'You can ask what data about you is stored, have it corrected or deleted, restrict or object to its use, and take it with you (Art. 15–21 GDPR). You can also complain to a data protection authority.'
		]
	}
];

const de: Section[] = [
	{
		heading: 'Was beim Besuch passiert',
		text: [
			'Die Seite läuft auf einem Server der Hetzner Online GmbH in Nürnberg. Anfragen erreichen ihn über Cloudflare, Inc., das die Seite schützt und beschleunigt und Anfragen dabei auch außerhalb der EU verarbeiten kann; Cloudflare ist nach dem EU-US Data Privacy Framework zertifiziert.',
			'Um die Seite auszuliefern und den Server zu schützen, protokolliert er jede Anfrage: IP-Adresse, Zeit, Seite, Browser und Status. Diese Protokolle werden spätestens nach etwa sechs Monaten automatisch gelöscht. Rechtsgrundlage: berechtigtes Interesse am sicheren Betrieb der Seite (Art. 6 Abs. 1 lit. f DSGVO).'
		]
	},
	{
		heading: 'Cookies',
		text: [
			'Das einzige Cookie ist „locale“. Es wird gesetzt, wenn Sie die Sprache wechseln, damit die Seite Ihre Wahl behält. Es enthält nur „en“ oder „de“ und läuft nach etwa einem Jahr ab. Es gibt kein Tracking, keine Analyse und keine Inhalte von anderen Seiten; die Schriften kommen von diesem Server.'
		]
	},
	{
		heading: 'E-Mail',
		text: [
			'Wenn Sie an die oben genannte E-Mail-Adresse schreiben, werden Ihre Nachricht und Adresse nur zur Antwort verwendet und gelöscht, sobald sie nicht mehr gebraucht werden.'
		]
	},
	{
		heading: 'Ihre Rechte',
		text: [
			'Sie können Auskunft über Ihre gespeicherten Daten verlangen, sie berichtigen oder löschen lassen, ihre Verarbeitung einschränken oder ihr widersprechen und sie mitnehmen (Art. 15–21 DSGVO). Außerdem können Sie sich bei einer Datenschutzaufsichtsbehörde beschweren.'
		]
	}
];

export const privacy = (locale: Locale): Section[] => (locale === 'de' ? de : en);
