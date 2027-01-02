import type { Locale } from './i18n.ts';

type Section = { heading: string; text: string[] };

const en: Section[] = [
	{
		heading: 'Visiting the site',
		text: [
			'The server and the content delivery network in front of it log each request (IP address, time, page, browser) to deliver the site and keep it secure, and delete the logs after six months at the latest. The network may process requests outside the EU, covered by the EU-US Data Privacy Framework. Legal basis: Art. 6(1)(f) GDPR.'
		]
	},
	{
		heading: 'Cookies',
		text: [
			'The only cookie remembers the language you picked. Your browser stores your light or dark mode preference and visited eras locally. The 2001 guestbook publishes the latest 50 nicknames, messages, optional website links and timestamps. Email us to request removal. The poll and visit counter store totals. No tracking, no analytics, nothing loaded from other sites.'
		]
	},
	{
		heading: 'Your rights',
		text: [
			'Emails are used only to answer them. You can ask for access to your data, its correction, deletion or a copy, restrict or object to its use (Art. 15–21 GDPR), and complain to a data protection authority.'
		]
	}
];

const de: Section[] = [
	{
		heading: 'Besuch der Seite',
		text: [
			'Der Server und das vorgeschaltete Content Delivery Network protokollieren jede Anfrage (IP-Adresse, Zeit, Seite, Browser), um die Seite auszuliefern und zu schützen, und löschen die Protokolle spätestens nach sechs Monaten. Das Netzwerk kann Anfragen auch außerhalb der EU verarbeiten, abgesichert durch das EU-US Data Privacy Framework. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO.'
		]
	},
	{
		heading: 'Cookies',
		text: [
			'Das einzige Cookie merkt sich die gewählte Sprache. Dein Browser speichert Hell- oder Dunkelmodus und besuchte Epochen lokal. Das Gästebuch von 2001 veröffentlicht die letzten 50 Spitznamen, Nachrichten, optionalen Links und Zeitangaben. Löschung per E-Mail anfragen. Umfrage und Besucherzähler speichern Summen. Kein Tracking, keine Analyse, nichts von anderen Seiten.'
		]
	},
	{
		heading: 'Ihre Rechte',
		text: [
			'E-Mails werden nur zur Antwort verwendet. Sie können Auskunft, Berichtigung, Löschung oder eine Kopie Ihrer Daten verlangen, ihre Verarbeitung einschränken oder ihr widersprechen (Art. 15–21 DSGVO) und sich bei einer Datenschutzaufsichtsbehörde beschweren.'
		]
	}
];

export const privacy = (locale: Locale): Section[] => (locale === 'de' ? de : en);
