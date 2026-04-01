import { test, expect } from '@playwright/test';

// Variables for the Exc_Create scenario
const TARGET_ORDER = 'GORTEST24020';
const CUSTOMER_EMAIL = 'prerak.ghatode@hotwaxsystems.com';

test('Scenario: Exc_Create - Exchange Return Creation', async ({ page }) => {
    test.setTimeout(600000); // 10 minutes

    console.log(`Starting Exchange Return Creation for Order: ${TARGET_ORDER}...`);

    // 1. Navigate to AfterShip Returns App in Shopify Admin
    console.log('Navigating to AfterShip Returns in Shopify Admin...');
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list', { waitUntil: 'networkidle', timeout: 90000 });

    // Take a screenshot of the main page
    await page.screenshot({ path: 'debug-admin-main.png' });
    console.log('Main page screenshot saved to debug-admin-main.png');

    // Wait for the main app iframe
    console.log('Waiting for app-iframe...');
    await page.waitForSelector('iframe[name="app-iframe"]', { timeout: 60000 });
    const adminFrame = page.frameLocator('iframe[name="app-iframe"]').first();

    // Check if we are on a login/auth page inside the iframe
    const frameUrl = await page.frame({ name: 'app-iframe' })?.url();
    console.log(`Iframe URL: ${frameUrl}`);

    // Take a screenshot of the iframe content if possible
    await page.screenshot({ path: 'debug-iframe-content.png' });

    // 2. Open "Create request"
    console.log('Clicking "Create request"...');
    // Using a more flexible selector for the button
    const createRequestBtn = adminFrame.locator('button').filter({ hasText: /^Create request$/ }).first();

    try {
        await createRequestBtn.waitFor({ state: 'visible', timeout: 60000 });
        await createRequestBtn.click();
    } catch (e) {
        console.error('Failed to find "Create request" button. Taking failure screenshot...');
        await page.screenshot({ path: 'failure-create-request.png' });
        // Check for common error messages
        const bodyText = await adminFrame.locator('body').innerText();
        console.log('Iframe Body Text Snippet:', bodyText.substring(0, 500));
        throw e;
    }

    // 3. Fill Order Details
    console.log(`Filling order number: ${TARGET_ORDER} and email: ${CUSTOMER_EMAIL}...`);
    const orderNumberInput = adminFrame.getByRole('textbox', { name: 'Order number' });
    const emailInput = adminFrame.getByRole('textbox', { name: 'Customer email' });

    await orderNumberInput.waitFor({ state: 'visible', timeout: 10000 });
    await orderNumberInput.fill(TARGET_ORDER);
    await emailInput.fill(CUSTOMER_EMAIL);

    // 4. Create request and handle Portal Popup
    console.log('Clicking "Create" and waiting for Portal popup...');
    const portalPagePromise = page.waitForEvent('popup');
    await adminFrame.getByRole('button', { name: 'Create', exact: true }).click();
    const portalPage = await portalPagePromise;

    // Wait for Portal page to load
    await portalPage.waitForLoadState('load');
    console.log('Portal page opened.');

    // 5. Select Item (Venice Necklace 18k Gold)
    console.log('Selecting Venice Necklace 18k Gold...');
    const itemBtn = portalPage.getByRole('button', { name: /Venice Necklace 18k Gold/i }).first();
    await itemBtn.waitFor({ state: 'visible', timeout: 60000 });
    await itemBtn.click();

    // 6. Select Return Reason
    console.log('Selecting Return Reason: Style is Damaged -> The chain is damaged...');
    await portalPage.getByRole('button', { name: 'Style is Damaged' }).click();
    await portalPage.getByRole('button', { name: 'The chain is damaged' }).click();

    // 7. Choose Resolution: Exchange
    console.log('Selecting Exchange resolution...');
    await portalPage.getByRole('button', { name: 'Exchange for the same item' }).click();

    // 8. Select Exchange Variant (18k Gold Plated, 17 in.)
    console.log('Selecting variant attributes...');
    await portalPage.getByLabel('18k Gold Plated').getByText('18k Gold Plated').click();
    await portalPage.getByText('17 in.', { exact: true }).click();

    console.log('Clicking "Select" variant button...');
    await portalPage.getByRole('button', { name: 'Select' }).click();

    // 9. Proceed to Next
    console.log('Clicking Next...');
    await portalPage.getByRole('button', { name: 'Next' }).click();

    // 10. Choose Shipping Method: Ship with a returns label
    console.log('Selecting "Ship with a returns label"...');
    await portalPage.getByText('Ship with a returns label').click();

    console.log('Clicking Next to payment...');
    await portalPage.getByRole('button', { name: 'Next' }).click();

    // 11. Submit and Handle Payment Popup
    console.log('Clicking "Pay and submit" and waiting for Payment popup...');
    await portalPage.getByRole('button', { name: 'Pay and submit', exact: true }).click();

    const checkoutPagePromise = portalPage.waitForEvent('popup');
    await portalPage.getByRole('button', { name: 'Continue' }).click();
    const checkoutPage = await checkoutPagePromise;

    // 12. Complete Order in Shopify Checkout
    console.log('Waiting for Shopify Checkout page...');
    await checkoutPage.waitForLoadState('load');

    console.log('Clicking "Complete order"...');
    const completeBtn = checkoutPage.getByRole('button', { name: 'Complete order' });
    await completeBtn.waitFor({ state: 'visible', timeout: 60000 });
    await completeBtn.click();

    console.log('Workflow complete for order ' + TARGET_ORDER);
    await page.waitForTimeout(5000);
});
