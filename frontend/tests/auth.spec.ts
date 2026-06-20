import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should login successfully with admin credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('/en/login');

    // Fill in credentials using types since names are missing in some inputs
    await page.fill('input[type="email"]', 'admin@news.com');
    await page.fill('input[type="password"]', 'Admin123');

    // Click submit
    await page.click('button[type="submit"]');

    // Wait for navigation/dashboard
    await page.waitForURL('**/dashboard');

    // Check for dashboard elements (Arabic text if routed to /ar/dashboard or English if /en/dashboard)
    // The current app redirects to /ar/dashboard if no locale cookie is set or based on detection
    // Let's check for the presence of the dashboard layout
    await expect(page.locator('aside')).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/en/login');
    await page.fill('input[type="email"]', 'wrong@news.com');
    await page.fill('input[type="password"]', 'WrongPass123!');
    await page.click('button[type="submit"]');

    // Check for error message in the UI
    const errorMsg = page.locator('div.text-red-400');
    await expect(errorMsg).toBeVisible();
  });
});
