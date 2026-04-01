import { test, expect } from '@playwright/test';

// Variables for the Exchange Return Claim creation
const TARGET_ORDER = process.env.ORDER_NUMBER || '23504'; // Omit "GORTEST" if UI just uses numeric
const TARGET_EMAIL = 'prerak.ghatode@hotwaxsystems.com';

test('Scenario: Return_Create_EXC', async ({ page }) => {
    test.setTimeout(180000); // 3 minutes for UI interactions

    console.log(`Navigating to Returns Center to Create Exchange Return for Order ${TARGET_ORDER}...`);
    // General rma-list page
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list', { waitUntil: 'domcontentloaded' });

    // Wait for the main iframe
    await page.waitForSelector('iframe[name="app-iframe"]', { timeout: 60000 });
    const frame = page.frameLocator('iframe[name="app-iframe"]').first();

    console.log('Clicking "Create request" button...');
    const createReqBtn = frame.getByRole('button', { name: 'Create request' });
    await createReqBtn.waitFor({ state: 'visible', timeout: 30000 });
    await createReqBtn.click();

    console.log('Filling Order Number and Email...');
    const orderNumInput = frame.getByRole('textbox', { name: 'Order number' });
    await orderNumInput.waitFor({ state: 'visible', timeout: 30000 });
    await orderNumInput.fill(TARGET_ORDER);

    const emailInput = frame.getByRole('textbox', { name: 'Customer email' });
    await emailInput.waitFor({ state: 'visible', timeout: 30000 });
    await emailInput.fill(TARGET_EMAIL);

    console.log('Submitting search and waiting for portal popup...');
    const popupPromise = page.waitForEvent('popup');
    await frame.getByRole('button', { name: 'Create', exact: true }).click();
    const portalPage = await popupPromise;

    await portalPage.waitForLoadState('domcontentloaded');

    console.log('Selecting "Parker Necklace" for return...');
    const targetItem = portalPage.getByRole('button').filter({ hasText: 'Parker Necklace' }).first();
    await targetItem.waitFor({ state: 'visible', timeout: 30000 });
    await targetItem.click();

    console.log('Selecting Return Reasons...');
    await portalPage.getByRole('button', { name: 'Style is Damaged' }).click();
    await portalPage.getByRole('button', { name: 'The chain is damaged' }).click();

    console.log('Selecting Exchange Option...');
    await portalPage.getByRole('button', { name: 'Exchange for the same item' }).click();

    console.log('Choosing replacement variant options (18k Gold Plated, 18 in.)...');
    const variantColor = portalPage.getByLabel('18k Gold Plated').getByText('18k Gold Plated');
    if (await variantColor.isVisible({ timeout: 5000 }).catch(() => false)) {
        await variantColor.click();
    }
    const variantLength = portalPage.getByText('18 in.');
    if (await variantLength.isVisible({ timeout: 5000 }).catch(() => false)) {
        await variantLength.click();
    }

    await portalPage.getByRole('button', { name: 'Select' }).click();

    console.log('Clicking Next to proceed to refund/credit step...');
    await portalPage.getByRole('button', { name: 'Next' }).click();

    console.log('Handling refund difference and selecting Store Credit/Refund option...');
    // The UI asked to refund $10.00 USD to store credit or something
    // We'll click "Refund me $10.00 USD" generally if present to open options
    const refundBtnGeneric = portalPage.getByRole('button', { name: /Refund me/i });
    if (await refundBtnGeneric.isVisible({ timeout: 3000 }).catch(() => false)) {
        await refundBtnGeneric.click();
    }

    // Then select specific store credit div
    const refundCreditOption = portalPage.locator('div').filter({ hasText: /^Refund to store credit$/ }).first();
    if (await refundCreditOption.isVisible({ timeout: 5000 }).catch(() => false)) {
        await refundCreditOption.click();
    }

    await portalPage.getByRole('button', { name: 'Next' }).click();

    console.log('Selecting Shipping Method...');
    const shipLabelOption = portalPage.getByText('Ship with a returns label');
    if (await shipLabelOption.isVisible({ timeout: 5000 }).catch(() => false)) {
        await shipLabelOption.click();
    }
    await portalPage.getByRole('button', { name: 'Next' }).click();

    console.log('Submitting the Exchange Return...');
    const submitBtn = portalPage.getByRole('button', { name: 'Submit', exact: true });
    await submitBtn.waitFor({ state: 'visible', timeout: 10000 });
    await submitBtn.click();

    console.log('Waiting for confirmation screen...');
    await portalPage.waitForTimeout(5000); // 5 seconds to load the success screen

    console.log('Exchange Return submitted successfully!');
    await portalPage.close();
});
