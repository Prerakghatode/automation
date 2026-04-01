import { test, expect } from '@playwright/test';

// Define the order we want to process
const TARGET_ORDER = 'GORTEST24096';

test('Scenario: Return_NoRestock_OPM', async ({ page }) => {
    test.setTimeout(300000); // 5 minutes

    console.log(`Navigating to Returns Center to process ${TARGET_ORDER}...`);
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list', { waitUntil: 'load' });

    // The main app is rendered within an iframe
    console.log('Waiting for the app iframe...');
    await page.waitForSelector('iframe[name="app-iframe"]', { timeout: 60000 });
    const frame = page.frameLocator('iframe[name="app-iframe"]');

    // 1. Search and Locate the specific order
    console.log(`Searching for order: ${TARGET_ORDER}...`);

    // Try to find search input - common Polaris/AfterShip search patterns
    const searchInput = frame.locator('input[placeholder*="Search"], input[aria-label*="Search"]').first();

    try {
        await searchInput.waitFor({ state: 'visible', timeout: 15000 });
        await searchInput.fill(TARGET_ORDER);
        await page.keyboard.press('Enter');
        console.log('Search submitted.');
    } catch (e) {
        console.log('Search input not found, attempting to find order directly on page...');
    }

    await page.waitForTimeout(5000);

    const orderRow = frame.getByText(TARGET_ORDER);
    await orderRow.first().waitFor({ state: 'visible', timeout: 60000 });
    await orderRow.first().click();

    // Give it a moment to load details
    await page.waitForTimeout(3000);

    // 2. Receive Items
    console.log('Clicking "Receive items"...');
    const receiveBtn = frame.getByRole('button', { name: 'Receive items', exact: true });
    await receiveBtn.waitFor({ state: 'visible', timeout: 60000 });
    await receiveBtn.click();

    // Wait for the modal
    await page.waitForTimeout(2000);

    console.log('Handling Restock options for Return_NoRestock_OPM...');

    // We want NO RESTOCK. Look for the checkbox.
    const restockLabel = frame.getByText('Restock at:');

    if (await restockLabel.isVisible({ timeout: 10000 }).catch(() => false)) {
        // Check if the restock section is active
        const locationDropdown = frame.locator('div').filter({ hasText: /^Restock at:$/ }).locator('button, a, [role="button"]').first();

        if (await locationDropdown.isVisible({ timeout: 2000 }).catch(() => false)) {
            console.log('Restock seems to be ON. Clicking to uncheck...');
            await restockLabel.click();
            await page.waitForTimeout(1000);
        } else {
            console.log('Restock seems to be already OFF.');
        }
    }

    console.log('Submitting receive items...');
    const submitBtn = frame.getByRole('button', { name: 'Submit' });
    await submitBtn.click();

    // Wait for submission to complete
    await page.waitForTimeout(5000);

    // 3. Resolve Return
    console.log('Resolving the return...');
    const resolveBtn = frame.getByRole('button', { name: /Resolve return/i, exact: false }).first();
    await resolveBtn.waitFor({ state: 'visible', timeout: 60000 });
    await resolveBtn.click();

    console.log('Confirming Resolve return...');
    const confirmBtn = frame.getByRole('button', { name: /confirm/i }).first();
    await confirmBtn.waitFor({ state: 'visible', timeout: 60000 });
    await confirmBtn.click();

    console.log('Workflow complete for order ' + TARGET_ORDER);
    await page.waitForTimeout(5000);
});
