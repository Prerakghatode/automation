import { test as setup } from '@playwright/test';
import { chromium } from 'playwright';
import fs from 'fs';

const authFile = 'storageState.json';

setup('authenticate', async () => {

    if (fs.existsSync(authFile)) {
        console.log('storageState.json already exists. Skipping login.');
        return;
    }

    setup.setTimeout(300000);

    console.log("Opening Shopify Accounts login in persistent context...");

    const context = await chromium.launchPersistentContext(
        './shopify-user-data',
        {
            headless: false,
            channel: 'chrome'
        }
    );

    const page = context.pages().length > 0 ? context.pages()[0] : await context.newPage();

    await page.goto('https://admin.shopify.com');

    console.log("Please login manually in the browser...");

    // Wait until Shopify admin loads the orders page
    await page.waitForURL(/admin\.shopify\.com\/store\/gorjana-sandbox\/orders.*/, { timeout: 300000 });

    await page.waitForLoadState('networkidle');

    console.log("Shopify Admin loaded.");

    await context.storageState({ path: authFile });

    console.log("Session saved to storageState.json");

    await context.close();
});