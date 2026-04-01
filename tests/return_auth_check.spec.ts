import { test, expect } from '@playwright/test';
import { chromium } from 'playwright';

test('Check Session Storage', async ({ }) => {
    const context = await chromium.launchPersistentContext(
        './shopify-user-data',
        {
            headless: false,
            channel: 'chrome'
        }
    );
    const page = context.pages().length > 0 ? context.pages()[0] : await context.newPage();

    await page.goto('https://admin.shopify.com');
    await page.pause();
});
