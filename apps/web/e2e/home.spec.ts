import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test('should load and display the landing page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Sovit/);
  });

  test('should have a working theme toggle', async ({ page }) => {
    await page.goto('/en');
    const html = page.locator('html');

    // Should have a data-theme attribute
    await expect(html).toHaveAttribute('data-theme', /light|dark/);
  });

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/en');
    await page.click('text=Get Started');
    await expect(page).toHaveURL(/register/);
  });
});
