import { test, expect } from '@playwright/test';

test('open Shopify orders page', async ({ page }) => {
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/orders');

    console.log("Current URL:", page.url());
    await page.screenshot({ path: 'debug.png', fullPage: true });

    await expect(page.locator('h1')).toContainText('Orders');
});
