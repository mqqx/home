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
