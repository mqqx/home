import { expect, test } from '@playwright/test';
import { UPLOAD_TOKEN } from './env.ts';

const today = () =>
	new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());

test('shouldRefuseTheUpload_whenTheTokenIsWrong', async ({ request }) => {
	const answer = await request.put('/api/activity', {
		headers: { authorization: 'Bearer wrong' },
		data: { claude: {}, codex: {} }
	});

	expect(answer.status()).toBe(401);
});

test('shouldRefuseTheUpload_whenTheCountsAreMalformed', async ({ request }) => {
	const answer = await request.put('/api/activity', {
		headers: { authorization: `Bearer ${UPLOAD_TOKEN}` },
		data: { claude: { yesterday: 3 }, codex: {} }
	});

	expect(answer.status()).toBe(400);
});

test('shouldShowTheUploadedSessions_whenTheLaptopSentThem', async ({ request, page }) => {
	const answer = await request.put('/api/activity', {
		headers: { authorization: `Bearer ${UPLOAD_TOKEN}` },
		data: { claude: { [today()]: 6 }, codex: { [today()]: 1 } }
	});
	expect(answer.status()).toBe(204);

	await page.goto('/');

	await expect(page.getByText(/7\s+AI sessions/)).toBeVisible();
	await expect(page.getByRole('img', { name: /0 contributions and 7 AI sessions/ })).toBeVisible();
});

test('shouldShowRaxisNumbersRoundedDown_whenTheLaptopSentThem', async ({ request, browser }) => {
	const headers = { authorization: `Bearer ${UPLOAD_TOKEN}` };
	const raxi = { releases: 731, commits: 2499, tests: 7012 };
	const sent = await request.put('/api/activity', {
		headers,
		data: { claude: {}, codex: {}, raxi }
	});
	expect(sent.status()).toBe(204);
	// An upload without them keeps the last ones
	await request.put('/api/activity', { headers, data: { claude: {}, codex: {} } });

	for (const [locale, numbers] of [
		['en-US', ['700+ releases', '2,400+ commits', '7,000+ tests', '2 Android apps on Google Play']],
		['de-DE', ['700+ Releases', '2.400+ Commits', '7.000+ Tests', '2 Android-Apps bei Google Play']]
	] as const) {
		const page = await browser.newPage({ locale });
		await page.goto('/');
		await expect(page.getByTestId('showcase').getByRole('listitem')).toHaveText([...numbers]);
		await page.close();
	}
});

test('shouldShowTheDaysBreakdown_whenHoveringItsCell', async ({ page }) => {
	await page.goto('/');

	// The only active day, so the lowest level
	await page.locator('.grid i.l1').hover();

	await expect(page.locator('.tip')).toContainText('Claude 6 · Codex 1');
});

test('shouldAnswerInGerman_whenTheBrowserPrefersGerman', async ({ browser }) => {
	const context = await browser.newContext({ locale: 'de-DE' });
	const page = await context.newPage();

	await page.goto('/');

	await expect(page.locator('html')).toHaveAttribute('lang', 'de');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Software mit Substanz.');
	await context.close();
});

test('shouldRememberTheLanguage_whenSwitched', async ({ page }) => {
	await page.goto('/legal');

	await page.getByTitle('Auf Deutsch').click();

	await expect(page).toHaveURL(/\/legal$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Impressum');
	await page.goto('/');
	await expect(page.locator('html')).toHaveAttribute('lang', 'de');
});

test('shouldShowTheCompanyAndAddress_onTheLegalNotice', async ({ page }) => {
	await page.goto('/legal');

	await expect(page.getByText('hmmr dev LLC', { exact: true })).toBeVisible();
	await expect(page.getByText('1 Example Street')).toBeVisible();
	await expect(page.getByRole('link', { name: 'contact@hmmr.dev' })).toBeVisible();
});

test('shouldLoadWithoutPolicyViolations_whenTheCspIsEnforced', async ({ page }) => {
	const problems: string[] = [];
	page.on('console', (message) => {
		if (message.type() === 'error') problems.push(message.text());
	});
	page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));

	await page.goto('/');
	await page.waitForLoadState('networkidle');

	expect(problems).toEqual([]);
	const fonts = await page.evaluate(() => document.fonts.check('800 54px Archivo'));
	expect(fonts).toBe(true);
});

test('shouldNameTheControllerAndTheOnlyCookie_onThePrivacyPage', async ({ page }) => {
	await page.goto('/');

	await page.getByRole('link', { name: 'Privacy' }).click();

	await expect(page).toHaveURL(/\/privacy$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
	await expect(page.getByText('1 Example Street')).toBeVisible();
	await expect(page.getByText(/only cookie/)).toBeVisible();
});

test('shouldOpenThePrivacyPage_whenAReleaseReplacedTheOpenPagesFiles', async ({ page }) => {
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	await page.route('**/_app/immutable/**', (route) => route.fulfill({ status: 404 }));

	await page.getByRole('link', { name: 'Privacy' }).click();

	await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
});

test('shouldShowThePrivacyPageInGerman_whenGermanIsPicked', async ({ page }) => {
	await page.goto('/lang/de?back=/privacy');

	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Datenschutz');
});

test('shouldShowTheNextRaxiPicture_whenAFewSecondsPass', async ({ page }) => {
	await page.clock.install();
	await page.goto('/');
	const showcase = page.getByTestId('showcase');
	await expect(showcase.getByRole('link', { name: 'Day plan' })).toBeVisible();

	await page.clock.runFor(6000);

	await expect(showcase.getByRole('link', { name: 'Shift plan' })).toBeVisible();
	await expect(showcase.getByRole('link', { name: 'Day plan' })).toBeHidden();
});

test('shouldStayOnThePickedPicture_whenAFewSecondsPass', async ({ page }) => {
	await page.clock.install();
	await page.goto('/');
	const showcase = page.getByTestId('showcase');

	await showcase.getByRole('button', { name: 'Driver app' }).click();
	await page.mouse.move(0, 0);
	await page.clock.runFor(20_000);

	await expect(showcase.getByRole('link', { name: 'Driver app' })).toBeVisible();
});

test('shouldNotMoveByItself_whenReducedMotionIsPreferred', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.clock.install();
	await page.goto('/');

	await page.clock.runFor(20_000);

	await expect(page.getByTestId('showcase').getByRole('link', { name: 'Day plan' })).toBeVisible();
});

test('shouldEnlargeThePicture_whenClickedAndCloseItOnEscape', async ({ page }) => {
	await page.goto('/');

	await page.getByTestId('showcase').getByRole('link', { name: 'Day plan' }).click();

	const enlarged = page.getByRole('dialog').getByRole('img', { name: 'Day plan' });
	await expect(enlarged).toBeVisible();
	await expect
		.poll(() => enlarged.evaluate((image: HTMLImageElement) => image.naturalWidth))
		.toBeGreaterThan(0);
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
});

for (const [locale, name, file] of [
	['en-US', 'Day plan', 'plan-en'],
	['de-DE', 'Tagesplan', 'plan-de']
]) {
	test(`shouldShowRaxiInTheReadersLanguage_when${locale}`, async ({ browser }) => {
		const context = await browser.newContext({ locale });
		const page = await context.newPage();

		await page.goto('/');

		const picture = page.getByTestId('showcase').getByRole('img', { name });
		await expect(picture).toHaveAttribute('src', new RegExp(file));
		await expect
			.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
			.toBeGreaterThan(0);
		await context.close();
	});
}

test('shouldOpenAnEmail_fromTheContactButton', async ({ page }) => {
	await page.goto('/');

	await expect(page.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
		'href',
		'mailto:contact@hmmr.dev'
	);
});

test('shouldShowTheActivityBeforeRaxi', async ({ page }) => {
	await page.goto('/');

	const raxi = await page.getByTestId('showcase').boundingBox();
	const activity = await page.getByRole('img', { name: /AI sessions/ }).boundingBox();

	expect(activity!.y).toBeLessThan(raxi!.y);
});

test('the home link follows the color scheme and shares a large preview', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByText(/hmmr dev LLC ·/i)).toHaveCount(0);
	const logo = page.getByRole('link', { name: 'hmmr.dev', exact: true }).locator('img:visible');
	for (const scheme of ['dark', 'light'] as const) {
		await page.emulateMedia({ colorScheme: scheme });
		await expect
			.poll(() => logo.evaluate((img: HTMLImageElement) => img.currentSrc))
			.toContain(`/brand/header-${scheme}.svg`);
	}
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		'https://hmmr.dev/brand/share.png'
	);
});

test('the theme button overrides the device preference across reloads', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/');
	await page.getByRole('button', { name: 'Switch to light mode' }).click();
	await page.reload();
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 243, 236)');
	await expect(page.locator('header img[src$="header-light.svg"]')).toBeVisible();
	await page.getByRole('button', { name: 'Switch to dark mode' }).click();
	await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(15, 15, 13)');
});

test('the four smaller projects follow Raxi and open real screenshots', async ({ page }) => {
	await page.goto('/');
	const headings = await page.locator('h2').allTextContents();
	expect(headings.slice(-5)).toEqual([
		expect.stringContaining('Raxi'),
		'Office',
		'Dashboard',
		'Health',
		'Travel'
	]);
	for (const project of ['Office', 'Dashboard', 'Health', 'Travel']) {
		await page.getByRole('link', { name: new RegExp('^' + project) }).click();
		const image = page.getByRole('dialog').locator('img');
		await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1120);
		await page.keyboard.press('Escape');
	}
});

for (const [locale, role, today, offer] of [
	[
		'en-US',
		'senior full-stack engineer',
		'directing AI agents',
		'Available for freelance projects'
	],
	['de-DE', 'Senior Full-Stack-Entwickler', 'KI-Agenten', 'Verfügbar für freiberufliche Projekte']
]) {
	test(`shouldSayWhoIsBehindThePageAndWhatIsOffered_when${locale}`, async ({ browser }) => {
		const context = await browser.newContext({ locale });
		const page = await context.newPage();

		await page.goto('/');

		const intro = page.getByTestId('intro');
		await expect(intro).toContainText('Maximilian Hammer');
		await expect(intro).toContainText(role);
		await expect(intro).toContainText(today);
		await expect(intro).toContainText(offer);
		await context.close();
	});
}

test('shouldNameTheTechnologies_onlyOnRaxi', async ({ page }) => {
	await page.goto('/');

	await expect(page.getByTestId('tech')).toHaveText([
		'Java · Spring Boot · Vue · TypeScript · Capacitor · SQLite'
	]);
});

test('shouldKeepTheContactButtonOnOneLine_onAPhoneInGerman', async ({ browser }) => {
	const context = await browser.newContext({
		locale: 'de-DE',
		viewport: { width: 360, height: 780 }
	});
	const page = await context.newPage();

	await page.goto('/');

	const button = page.getByRole('link', { name: 'Kontakt' });
	const [content, box] = await button.evaluate((link) => [link.scrollHeight, link.clientHeight]);
	expect(content).toBeLessThanOrEqual(box);
	await context.close();
});
