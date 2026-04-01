const { chromium } = require('playwright');

const authFile = 'storageState.json';

(async () => {
    console.log('Opening Chromium with persistent profile...');

    const context = await chromium.launchPersistentContext('./shopify-user-data-chromium', {
        headless: false,
        // No channel = uses Playwright bundled Chromium (avoids system Chrome SIGTRAP crash)
    });

    const page = context.pages().length > 0 ? context.pages()[0] : await context.newPage();

    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/orders');

    console.log('Please log in manually if needed, then navigate to the Orders page...');
    console.log('Waiting for: https://admin.shopify.com/store/gorjana-sandbox/orders');

    await page.waitForURL(/admin\.shopify\.com\/store\/gorjana-sandbox\/orders.*/, { timeout: 300000 });
    await page.waitForLoadState('networkidle');

    console.log('Orders page detected! Saving session...');

    await context.storageState({ path: authFile });

    console.log('Session saved to storageState.json');

    await context.close();
    process.exit(0);
})();
