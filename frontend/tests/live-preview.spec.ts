import { test, expect } from '@playwright/test';

test.describe('Live Preview', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/en/login');
    await page.fill('input[type="email"]', 'admin@news.com');
    await page.fill('input[type="password"]', 'Admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard');
  });

  test('should synchronize content between editor and preview', async ({ page, context }) => {
    // 1. Go to Articles and open an existing one (or create new)
    await page.goto('/en/dashboard/articles');
    
    // Click on the first article in the list
    const firstArticle = page.locator('table tbody tr').first();
    await firstArticle.click();
    
    await page.waitForURL(/\/dashboard\/articles\/edit\/\d+/);
    const articleId = page.url().split('/').pop();

    // 2. Open Live Preview in a new tab
    const [previewPage] = await Promise.all([
      context.waitForEvent('page'),
      page.click('button:has-text("معاينة مباشرة")'), // The Arabic text we added
    ]);

    await previewPage.waitForLoadState();
    
    // 3. Change content in editor
    const newTitle = `Live Test ${Math.floor(Math.random() * 1000)}`;
    await page.fill('input[placeholder="عنوان المقال..."]', newTitle);
    
    // 4. Verify in Preview page (should update via WebSocket)
    // We wait a bit for the debounce/socket broadcast
    await expect(previewPage.locator('h1')).toHaveText(newTitle, { timeout: 10000 });

    // 5. Change body content
    const editor = page.locator('.ProseMirror');
    await editor.click();
    await editor.fill('Updated content for live preview synchronization test.');
    
    // 6. Verify body in Preview
    await expect(previewPage.locator('.prose')).toContainText('Updated content for live preview synchronization test.');
  });
});
