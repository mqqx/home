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
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Verteilte Systeme, Kubernetes und Platform Engineering.'
	);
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

test('shouldShowThePrivacyPageInGerman_whenGermanIsPicked', async ({ page }) => {
	await page.goto('/lang/de?back=/privacy');

	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Datenschutz');
});
