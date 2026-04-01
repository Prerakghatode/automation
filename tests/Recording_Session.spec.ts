import { test, expect } from '@playwright/test';

test('Recording Session', async ({ page }) => {
    console.log('Opening Playwright Inspector for recording...');
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox', { waitUntil: 'load' });

    // This will open the Playwright Inspector and allow the user to record actions
    await page.pause();
});
