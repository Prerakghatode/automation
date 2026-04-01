import { test } from '@playwright/test';

// Use the same storage state as the tests to ensure "the same screen"
test.use({
    storageState: 'storageState.json',
    video: 'on',
    viewport: { width: 1280, height: 720 }
});

test('Manual Recording Session', async ({ page }) => {
    // Disable timeout to allow the user to perform operations
    test.setTimeout(0);

    console.log('Navigating to AfterShip Returns Center using stored session...');
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list', { waitUntil: 'load' });

    console.log('--------------------------------------------------');
    console.log('RECORDING IS ACTIVE.');
    console.log('1. A browser window has opened with the Playwright Inspector.');
    console.log('2. Perform your actions in the browser.');
    console.log('3. Use the "Resume" button in the Inspector when you are finished.');
    console.log('--------------------------------------------------');

    // Use page.pause() to open the Playwright Inspector with Pause/Resume controls
    await page.pause();
});
