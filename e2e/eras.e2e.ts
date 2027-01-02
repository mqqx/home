import { test, expect } from '@playwright/test';
test('website eras survive navigation independently of color mode', async ({ page }) => {
	await page.goto('/');
	const picker = page.getByRole('combobox', { name: 'Website style' });
	await expect(picker).toHaveValue('', { timeout: 2000 });
	for (const year of ['1995', '2001', '2007', '2012', '2016', '']) {
		await picker.selectOption(year);
		await expect(page.locator('html')).toHaveAttribute('data-era', year);
		await page.reload();
		await expect(picker).toHaveValue(year);
		await expect(page.getByTestId('showcase')).toBeVisible();
	}
});

test('only explicit links select retro styles, even for returning visitors', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('era', '1998');
		localStorage.setItem('theme', 'dark');
	});
	await page.goto('/?other=1#top');
	const picker = page.locator('select');
	await picker.selectOption('2001');
	expect(page.url()).toContain('?other=1&theme=2001#top');
	await page.goto('/?theme=2007');
	await expect(picker).toHaveValue('2007');
	await page.locator('.lang').click();
	await expect(picker).toHaveValue('2007');
	await page.locator('footer a').first().click();
	await expect(picker).toHaveValue('2007');
	await page.goto('/?theme=today');
	await expect(picker).toHaveValue('');
	for (const path of ['/', '/?theme=unknown']) {
		await page.goto(path);
		await expect(picker).toHaveValue('', { timeout: 1500 });
		await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
		await expect(page.locator('.desktop')).toHaveCount(0);
	}
	await picker.selectOption('1998');
	await picker.selectOption('');
	expect(new URL(page.url()).searchParams.has('theme')).toBe(false);
});

test('2001 counts page views and sprinkles stars only when motion is allowed', async ({ page }) => {
	await page.goto('/?theme=2001');
	const counter = page.locator('output');
	await expect(counter).toHaveText(/^\d{7,}$/, { timeout: 2000 });
	const first = Number(await counter.textContent());
	await page.reload();
	await expect(counter).toHaveText(String(first + 1).padStart(7, '0'));
	await page.mouse.move(150, 150);
	await expect(page.locator('.spark').first()).toBeVisible();
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.mouse.move(300, 300);
	await expect(page.locator('.spark')).toHaveCount(0);
	await page.locator('select').selectOption('2012');
	await expect(counter).toHaveCount(0);
});
