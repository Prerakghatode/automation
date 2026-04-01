import { test, expect } from '@playwright/test';

test('Debug Iframes', async ({ page }) => {
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list', { waitUntil: 'load' });
    await page.waitForTimeout(10000); // Wait for potential iframes to load

    const frames = page.frames();
    console.log(`Total frames found: ${frames.length}`);
    for (const frame of frames) {
        console.log(`Frame name: ${frame.name()}, URL: ${frame.url()}`);
    }

    const iframes = await page.locator('iframe').all();
    console.log(`Iframe elements found via locator: ${iframes.length}`);
    for (let i = 0; i < iframes.length; i++) {
        const name = await iframes[i].getAttribute('name');
        const id = await iframes[i].getAttribute('id');
        const src = await iframes[i].getAttribute('src');
        console.log(`Iframe ${i}: name=${name}, id=${id}, src=${src}`);
    }
});
