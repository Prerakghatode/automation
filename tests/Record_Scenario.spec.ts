import { test, chromium } from '@playwright/test';
import path from 'path';

test('Manual Recording Session', async ({ }) => {
    const userDataDir = path.resolve('./shopify-user-data');
    console.log(`Using user data directory: ${userDataDir}`);

    const context = await chromium.launchPersistentContext(userDataDir, {
        headless: false,
        viewport: { width: 1280, height: 720 },
        args: ['--start-maximized'],
        recordVideo: {
            dir: path.resolve('./recordings/manual_scenario'),
            size: { width: 1280, height: 720 }
        }
    });

    const page = context.pages().length > 0 ? context.pages()[0] : await context.newPage();

    // Set an extremely long timeout to allow manual work
    test.setTimeout(0);

    console.log('Navigating to: https://admin.shopify.com/store/gorjana-sandbox/');
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/', { waitUntil: 'load' });

    console.log('--- RECORDING ACTIVE ---');
    console.log('Browser is OPEN and HEADED.');
    console.log('Actionable steps will be saved as video in ./recordings/manual_scenario');
    console.log('Please perform your operations now.');
    console.log('When finished, either close the browser or press "Resume" in the Playwright Inspector.');

    // Pause to allow manual interaction
    await page.pause();

    // Close context to ensure video is finalized and saved
    await context.close();
    console.log('Recording session ended. Video saved.');
});
