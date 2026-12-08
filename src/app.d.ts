// See https://svelte.dev/docs/kit/types#app.d.ts

declare global {
	/** The released version (X.Y.Z), or "dev" outside a release build */
	const __APP_VERSION__: string;
	/** Short commit hash of the release, empty outside a release build */
	const __APP_REVISION__: string;

	namespace App {
		interface Locals {
			/** UI language: the switch's cookie, else the browser's first language */
			locale: import('#lib/i18n.ts').Locale;
		}
	}
}

export {};
