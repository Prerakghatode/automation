import { test, expect } from '@playwright/test';

// Define the Claim ID we want to process for warranties. 
// Note: Warranties use Claim IDs (like BH1VVNZ9) instead of Order IDs in the main list.
const TARGET_CLAIM_ID = 'BH1VVNZ9';

test('Scenario: Warranty_With_Order', async ({ page }) => {
  test.setTimeout(120000); // 2 minutes

  console.log(`Navigating to AfterShip Portal to process Warranty Claim ${TARGET_CLAIM_ID}...`);
  // Base portal URL
  await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership', { waitUntil: 'load' });

  // The main app is rendered within an iframe
  // We wait for the iframe to be attached to the DOM
  await page.waitForSelector('iframe[name="app-iframe"]', { timeout: 30000 });
  const frame = page.frameLocator('iframe[name="app-iframe"]').first();

  console.log('Navigating to the Warranty list tab...');
  // The user clicked "View more" -> "Warranty" in the sidebar
  // A robust way mapping to the user's action
  const warrantyLink = await page.getByRole('link', { name: 'Warranty' }).first();
  await warrantyLink.waitFor({ state: 'visible', timeout: 30000 });
  await warrantyLink.click();

  // Give it a moment to load the warranty list inside the iframe
  await page.waitForTimeout(3000);

  // 1. Locate and click on the specific claim
  console.log(`Looking for Claim ID: ${TARGET_CLAIM_ID}...`);
  const targetRow = frame.getByText(TARGET_CLAIM_ID);
  await targetRow.first().waitFor({ state: 'visible', timeout: 30000 });
  await targetRow.first().scrollIntoViewIfNeeded();
  await targetRow.first().click();

  // Give it a moment to load the details view via Single Page App navigation
  await page.waitForTimeout(3000);

  // 2. Approve Claim
  console.log('Approving the warranty claim...');
  const approveBtn = frame.getByRole('button', { name: 'Approve', exact: true });
  await approveBtn.waitFor({ state: 'visible', timeout: 30000 });
  await approveBtn.click();

  await page.waitForTimeout(1000);
  console.log('Confirming Approve in modal...');
  const confirmApproveBtn = frame.getByLabel('Approve claim').getByRole('button', { name: 'Approve' });
  await confirmApproveBtn.waitFor({ state: 'visible', timeout: 10000 });
  await confirmApproveBtn.click();

  await page.waitForTimeout(3000);

  // 3. Process Claim -> Store Credit
  console.log('Processing claim for Store Credit...');
  const processBtn = frame.getByRole('button', { name: 'Process claim' });
  await processBtn.waitFor({ state: 'visible', timeout: 15000 });
  await processBtn.click();

  await page.waitForTimeout(2000);
  // User clicked "Repair item" then "Issue store credit" in the codegen
  // It looks like "Issue store credit" is an option in a menu 
  const storeCreditBtn = frame.getByRole('button', { name: 'Issue store credit', exact: true });
  await storeCreditBtn.waitFor({ state: 'visible', timeout: 10000 });
  await storeCreditBtn.click();

  await page.waitForTimeout(1500);

  // Select "Create a Shopify gift card" option
  console.log('Selecting "Create a Shopify gift card"...');
  const giftCardOption = frame.getByText('Create a Shopify gift card').first();
  await giftCardOption.waitFor({ state: 'visible', timeout: 5000 });
  await giftCardOption.click();

  console.log('Confirming Store Credit...');
  const confirmCreditBtn = frame.getByRole('button', { name: 'Confirm' });
  await confirmCreditBtn.waitFor({ state: 'visible', timeout: 5000 });
  await confirmCreditBtn.click();

  await page.waitForTimeout(4000);

  // 4. Resolve Warranty
  console.log('Marking claim as resolved...');
  const resolveBtn = frame.getByRole('button', { name: 'Mark as resolved' });
  if (await resolveBtn.isVisible({ timeout: 15000 }).catch(() => false)) {
    await resolveBtn.click();

    await page.waitForTimeout(1000);
    const confirmResolveBtn = frame.getByRole('button', { name: 'Confirm' }).last();
    if (await confirmResolveBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await confirmResolveBtn.click();
    }
  }

  await page.waitForTimeout(2000);

  // 5. Navigate back to list
  console.log('Going back to Warranty list...');
  const backBtn = frame.getByRole('button', { name: 'Warranty' }).first();
  if (await backBtn.isVisible().catch(() => false)) {
    await backBtn.click();
  }

  console.log('Reloading the page to see updated list...');
  await page.waitForTimeout(2000);
  await page.reload({ waitUntil: 'networkidle' });
});