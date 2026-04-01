/**
 * Connects to your already-running Chrome (with --remote-debugging-port=9222)
 * and extracts the Shopify session cookies into storageState.json
 */
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
    console.log('Connecting to your Chrome via CDP on port 9222...');

    let browser;
    try {
        browser = await chromium.connectOverCDP('http://localhost:9222');
    } catch (e) {
        console.error('Could not connect to Chrome. Make sure Chrome was launched with --remote-debugging-port=9222');
        console.error(e.message);
        process.exit(1);
    }

    const contexts = browser.contexts();
    if (contexts.length === 0) {
        console.error('No browser contexts found.');
        process.exit(1);
    }

    const context = contexts[0];
    const pages = context.pages();

    console.log(`Found ${pages.length} open tab(s).`);

    // Show open tabs
    for (const p of pages) {
        console.log(' - ', p.url());
    }

    // Find the Shopify admin tab
    let page = pages.find(p => p.url().includes('admin.shopify.com'));
    if (!page) {
        console.log('Shopify admin tab not found. Navigating to orders page...');
        page = pages[0];
        await page.goto('https://admin.shopify.com/store/gorjana-sandbox/orders');
        await page.waitForURL(/admin\.shopify\.com\/store\/gorjana-sandbox\/orders.*/, { timeout: 60000 });
        await page.waitForLoadState('networkidle');
    }

    console.log('Current URL:', page.url());

    // Save storage state
    await context.storageState({ path: 'storageState.json' });
    console.log('✅ Session saved to storageState.json');

    await browser.close();
    process.exit(0);
})();
