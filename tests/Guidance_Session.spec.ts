import { test, expect } from '@playwright/test';

test('Scenario: Manual Guidance Session', async ({ page }) => {
    test.setTimeout(700000); // 11 minutes+

    console.log('Navigating to Shopify Admin...');
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox', { waitUntil: 'load' });

    console.log('Browser is ready for manual actions. It will stay open for 10 minutes...');
    // Stay open for the user to perform manual tasks
    await page.waitForTimeout(600000);
});
