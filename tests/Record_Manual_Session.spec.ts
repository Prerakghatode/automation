import { test, chromium } from '@playwright/test';
import path from 'path';

test('Manual Recording Session - AfterShip Returns', async ({ }) => {
    const userDataDir = path.resolve('./shopify-user-data');
    console.log(`Using user data directory: ${userDataDir}`);

    const context = await chromium.launchPersistentContext(userDataDir, {
        headless: false,
        viewport: { width: 1280, height: 720 },
        args: ['--start-maximized'],
        recordVideo: {
            dir: path.resolve('./recordings/aftership_manual'),
            size: { width: 1280, height: 720 }
        }
    });

    const page = context.pages().length > 0 ? context.pages()[0] : await context.newPage();

    // Disable timeout for manual work
    test.setTimeout(0);

    console.log('Navigating to AfterShip Returns Center...');
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership', { waitUntil: 'load' });

    console.log('--- RECORDING STARTED ---');
    console.log('1. Perform your operations in the browser.');
    console.log('2. The video is being saved to ./recordings/aftership_manual');
    console.log('3. When finished, close the browser or click "Resume" in the Playwright Inspector.');

    // Wait for the inspector or manual actions
    await page.pause();

    // Explicitly close context to finalize video
    await context.close();
    console.log('Recording finalized.');
});
