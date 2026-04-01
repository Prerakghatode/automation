import { test, expect } from '@playwright/test';

// Define the order we want to process. Update this when running for a specific order.
const TARGET_ORDER = 'GORTEST24022';

test('Scenario: Return_Restock_OPM', async ({ page }) => {
    test.setTimeout(300000); // 5 minutes

    console.log(`Navigating to Returns Center to process ${TARGET_ORDER}...`);
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list', { waitUntil: 'load' });

    // The main app is rendered within an iframe
    // We wait for the iframe to be attached to the DOM
    await page.waitForSelector('iframe');
    const frame = page.frameLocator('iframe').first();

    // 1. Locate and click on the specific order
    console.log(`Looking for order: ${TARGET_ORDER}...`);
    const orderRow = frame.getByText(TARGET_ORDER);
    await orderRow.first().waitFor({ state: 'visible', timeout: 60000 });
    await orderRow.first().scrollIntoViewIfNeeded();
    await orderRow.first().click();

    // Give it a moment to load the details view via Single Page App navigation
    await page.waitForTimeout(3000);

    // 2. Receive Items
    console.log('Clicking "Receive items"...');
    // For safety, wait for page state to settle
    const receiveBtn = frame.getByRole('button', { name: 'Receive items', exact: true });
    await receiveBtn.waitFor({ state: 'visible', timeout: 60000 });
    await receiveBtn.click();

    // Wait for the modal/Receive items panel to fully render
    await page.waitForTimeout(2000);

    // Restock handling - SPECIFIC TO Return_Restock_OPM
    console.log('Handling Restock options for Return_Restock_OPM...');

    // Click the Restock checkbox if it needs to be checked (using locators from codegen)
    console.log('Clicking the "Restock at:" checkbox...');
    const restockText = frame.getByText('Restock at:').first();
    try {
        await restockText.waitFor({ state: 'visible', timeout: 60000 });
        await restockText.click();
    } catch (e) {
        // Fallback to the checkbox backdrop if the text isn't found
        const restockBox = frame.locator('.Polaris-Checkbox__Backdrop').first();
        await restockBox.click();
    }
    await page.waitForTimeout(1000); // give it a moment

    // Select location
    console.log('Opening Restock location dropdown...');
    // Finding the location dropdown button (which shows the current location name)
    // We look for the button next to "Restock at:"
    const locationDropdown = frame.getByText('Tampa', { exact: true });

    const selectTargetLocation = async () => {
        console.log('Clicking location dropdown...');
        await locationDropdown.click();
        await page.waitForTimeout(2000);

        console.log('Selecting location: 3295 Laguna Canyon Rd (avoiding New Warehouse)...');
        // Specifically look for the button whose name starts with the address
        const locationOption = frame.getByRole('button', { name: /^3295 Laguna Canyon Rd/i }).first();
        await locationOption.scrollIntoViewIfNeeded();
        await locationOption.click();
    };

    if (await locationDropdown.isVisible({ timeout: 1500 }).catch(() => false)) {
        await selectTargetLocation();
    } else {
        console.log('Location dropdown not found or not visible.');
    }

    console.log('Submitting receive items...');
    const submitBtn = frame.getByRole('button', { name: 'Submit' });
    await submitBtn.click();

    // Wait for the modal/Receive items button to disappear
    await page.waitForTimeout(3000);

    // 4. Resolve return
    console.log('Resolving the return...');
    const resolveBtn = frame.getByRole('button', { name: /Resolve return/i, exact: false }).first();
    await resolveBtn.waitFor({ state: 'visible', timeout: 60000 });
    await resolveBtn.click();

    console.log('Confirming Resolve return...');
    const confirmBtn = frame.getByRole('button', { name: /confirm/i }).first();
    await confirmBtn.waitFor({ state: 'visible', timeout: 60000 });
    await confirmBtn.click();

    await page.waitForTimeout(2000);

    // 5. Navigate back to list
    console.log('Going back to RMA list...');
    const backBtn = frame.getByRole('button', { name: /back/i }).or(frame.getByRole('link', { name: /back/i })).first();
    if (await backBtn.isVisible().catch(() => false)) {
        await backBtn.click();
    } else {
        const iconBtn = frame.locator('a, button').filter({ has: frame.locator('svg') }).first();
        await iconBtn.click();
    }

    console.log('Reloading the page to see updated list...');
    await page.waitForTimeout(2000);
    await page.reload({ waitUntil: 'networkidle' });
});
