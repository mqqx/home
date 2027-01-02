import { test, expect } from '@playwright/test';
test('desktop opens, drags, minimizes and restores abandoned projects', async ({ page }) => {
	await page.goto('/?theme=1998');
	await page.getByRole('button', { name: 'Start', exact: true }).click({ timeout: 1800 });
	await page.locator('.startmenu').getByText('Recycle Bin').click();
	const win = page.locator('[data-window="bin"]');
	await expect(win).toContainText('CoffeeChain');
	const bar = win.locator('.drag');
	const box = (await bar.boundingBox())!;
	await page.mouse.move(box.x + 15, box.y + 10);
	await page.mouse.down();
	await page.mouse.move(box.x + 55, box.y + 40);
	await page.mouse.up();
	expect((await bar.boundingBox())!.x).toBeGreaterThan(box.x);
	await win.getByTitle('Minimize').click();
	await expect(win).toBeHidden();
	await page.locator('.tasks').getByText('Recycle Bin').click();
	await win.getByText('Restore').first().click();
	await expect(win).not.toContainText('CoffeeChain');
	await page.locator('.icons').getByText('Dashboard').click();
	await expect(page.locator('[data-window="Dashboard"] img')).toBeVisible();
});
test('guestbook validates links and persists plain text and poll votes', async ({
	page,
	request
}) => {
	await page.goto('/?theme=2001');
	await page.getByText('How do you like my homepage?').click();
	await page.getByRole('button', { name: 'Great (0)' }).click();
	await expect(page.getByRole('button', { name: 'Great (1)' })).toBeDisabled();
	await page.getByText('Sign guestbook').click();
	await page.getByPlaceholder('Nickname').fill('Tester');
	await page.locator('textarea').fill('Hi <b>there</b>');
	await page.getByText('Publish', { exact: true }).click();
	await expect(page.getByText('Hi <b>there</b>', { exact: true })).toBeVisible();
	await page.reload();
	await page.getByText('Sign guestbook').click();
	await expect(page.getByText('Hi <b>there</b>', { exact: true })).toBeVisible();
	expect(
		(
			await request.post('/api/book', {
				data: { name: 'Test', message: 'x', url: 'javascript:alert(1)', color: 1 }
			})
		).status()
	).toBe(400);
});
test('Konami unlocks terminal', async ({ page }) => {
	await page.goto('/?theme=1995');
	for (const key of [
		'ArrowUp',
		'ArrowUp',
		'ArrowDown',
		'ArrowDown',
		'ArrowLeft',
		'ArrowRight',
		'ArrowLeft',
		'ArrowRight',
		'b',
		'a'
	])
		await page.keyboard.press(key);
	await expect(page.locator('html')).toHaveAttribute('data-era', 'terminal');
});

test('time machine, simulated crash, portfolio book and cookie parody', async ({ page }) => {
	await page.goto('/?theme=2012');
	await page.locator('.paper').getByText('Dashboard', { exact: true }).click();
	await expect(page.locator('.leaf img')).toHaveAttribute('src', '/showcase/pm25-en.webp');
	await page.locator('.machine').click();
	await page.getByText('Simulate crash', { exact: false }).click();
	await page.getByText('Insert coffee', { exact: false }).click();
	await page.getByRole('button', { name: '56k' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-speed', '56k');
	await page.locator('header select').selectOption('2016');
	await page.getByText('Crumbs only').click();
	await page.locator('.burger').click();
	await expect(page.getByText('More nothing')).toBeVisible();
	await page.locator('header select').selectOption('');
	await expect(page.locator('.machine')).toHaveCount(0);
});
