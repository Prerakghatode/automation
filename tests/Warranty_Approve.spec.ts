import { test, expect } from '@playwright/test';

// Variables for the Warranty Approval
const TARGET_ORDER = 'GORTEST23965';

test('Scenario: Warranty_Approve', async ({ page }) => {
    test.setTimeout(420000); // 7 minutes

    console.log('Navigating to AfterShip Warranty Claims list...');
    const warrantyClaimsUrl = 'https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/warranty/claims';
    await page.goto(warrantyClaimsUrl, { waitUntil: 'load' });

    // Wait for the iframe
    await page.waitForSelector('iframe', { timeout: 60000 });
    const frame = page.frameLocator('iframe').first();

    // Give it a moment to load the list
    await page.waitForTimeout(5000);

    // 1. Search for the order
    console.log(`Searching for order: ${TARGET_ORDER}...`);
    const searchInput = frame.getByPlaceholder('Search');
    await searchInput.waitFor({ state: 'visible', timeout: 30000 });
    await searchInput.fill(TARGET_ORDER);
    await page.keyboard.press('Enter');

    await page.waitForTimeout(5000);

    // 2. Open the order
    console.log('Opening the warranty claim...');
    const firstClaimRow = frame.getByRole('row').nth(1);
    await firstClaimRow.waitFor({ state: 'visible', timeout: 30000 });
    await firstClaimRow.click();

    await page.waitForTimeout(3000);

    // 3. Approve Claim
    console.log('Approving the warranty claim...');
    const approveBtn = frame.getByRole('button', { name: 'Approve', exact: true });
    await approveBtn.waitFor({ state: 'visible', timeout: 30000 });
    await approveBtn.click();

    await page.waitForTimeout(2000);
    console.log('Confirming Approve in modal...');
    const confirmApproveBtn = frame.getByRole('button', { name: 'Approve', exact: true }).last();
    await confirmApproveBtn.waitFor({ state: 'visible', timeout: 10000 });
    await confirmApproveBtn.click();

    await page.waitForTimeout(5000);

    // 4. Process Claim
    console.log('Clicking Process claim...');
    const processBtn = frame.getByRole('button', { name: 'Process claim' });
    await processBtn.waitFor({ state: 'visible', timeout: 30000 });
    await processBtn.click();

    await page.waitForTimeout(2000);

    console.log('Selecting Issue store credit...');
    // The user mentioned Repair Item dropdown -> issue store credit
    // We'll look for a button or text that allows changing the process type
    const storeCreditBtn = frame.getByRole('button', { name: 'Issue store credit', exact: true });
    if (await storeCreditBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
        await storeCreditBtn.click();
    } else {
        // Fallback: search for dropdown if it's hidden under 'Repair item'
        const dropdown = frame.getByRole('button', { name: /Repair item|Replace item/i }).first();
        if (await dropdown.isVisible().catch(() => false)) {
            await dropdown.click();
            await frame.getByText('Issue store credit').click();
        }
    }

    await page.waitForTimeout(2000);

    console.log('Checking "Create a Shopify gift card"...');
    // Based on the screenshot, clicking the label text or the checkbox backdrop works best for Polaris
    const giftCardLabel = frame.locator('label').filter({ hasText: 'Create a Shopify gift card' });
    await giftCardLabel.waitFor({ state: 'visible', timeout: 10000 });
    await giftCardLabel.click();

    await page.waitForTimeout(1000);

    console.log('Confirming processing...');
    const confirmProcessBtn = frame.getByRole('button', { name: 'Confirm', exact: true });
    await confirmProcessBtn.waitFor({ state: 'visible', timeout: 10000 });
    await confirmProcessBtn.click();

    await page.waitForTimeout(5000);

    // 5. Mark as Resolved
    console.log('Marking as resolved...');
    const resolveBtn = frame.getByRole('button', { name: 'Mark as resolved' });
    await resolveBtn.waitFor({ state: 'visible', timeout: 30000 });
    await resolveBtn.click();

    await page.waitForTimeout(2000);
    await page.waitForTimeout(3000);
    console.log('Confirming resolution...');
    // Making the locator more flexible as the exact text/role might vary slightly
    const finalConfirmBtn = frame.getByRole('button', { name: /confirm/i }).last();
    await finalConfirmBtn.waitFor({ state: 'visible', timeout: 20000 });
    await finalConfirmBtn.click();

    console.log('Workflow complete for order ' + TARGET_ORDER);
    await page.waitForTimeout(5000);
});
