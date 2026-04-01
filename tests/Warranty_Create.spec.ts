import { test, expect } from '@playwright/test';

// Variables for the Warranty Claim creation
const TARGET_ORDER = process.env.ORDER_NUMBER || '24489'; // Default to 24489 as requested
const TARGET_EMAIL = 'prerak.ghatode@hotwaxsystems.com';
const IMAGE_FILE_PATH = 'Screenshot from 2026-02-26 18-23-37.png';

test('Scenario: Warranty_Create', async ({ page }) => {
  test.setTimeout(180000); // 3 minutes, file uploads / popups might take a bit

  console.log(`Navigating to AfterShip Portal to Create Warranty for Order ${TARGET_ORDER}...`);
  // Base portal URL - use domcontentloaded to avoid hanging on external tracking pixels/scripts
  await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership', { waitUntil: 'domcontentloaded' });

  // The main app is rendered within an iframe
  await page.waitForSelector('iframe', { timeout: 60000 });
  let frame = page.frameLocator('iframe').first();

  console.log('Navigating to the Warranty list tab...');
  // The UI may load into a Dashboard initially instead of the Returns list depending on cache. 
  // Going directly to the Warranty Claims URL is the most robust cross-scenario approach.
  const warrantyClaimsUrl = 'https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/warranty/claims';
  await page.goto(warrantyClaimsUrl, { waitUntil: 'domcontentloaded' });

  // We wait for the iframe to be attached to the DOM again after navigation
  await page.waitForSelector('iframe', { timeout: 60000 });
  frame = page.frameLocator('iframe').first();

  // Give it a moment to load
  await page.waitForTimeout(3000);

  console.log('Opening the public Warranty Page...');
  // User clicked "Warranty page" tab then "Online Warranties" to open the customer portal popup
  const warrantyPageTab = frame.getByRole('tab', { name: 'Warranty page' });
  await warrantyPageTab.waitFor({ state: 'visible', timeout: 15000 });
  await warrantyPageTab.click();

  // Wait for the popup event
  const popupPromise = page.waitForEvent('popup');
  console.log('Clicking "Online Warranties" to open portal...');
  await frame.getByRole('button', { name: 'Online Warranties' }).click();

  // Capture the newly opened Warranty claims page
  const portalPage = await popupPromise;
  await portalPage.waitForLoadState('domcontentloaded');

  console.log('Entering Order Number and Email...');
  const orderInput = portalPage.getByRole('textbox', { name: 'Order Number*' });
  await orderInput.waitFor({ state: 'visible', timeout: 15000 });
  await orderInput.fill(TARGET_ORDER);

  const emailInput = portalPage.getByRole('textbox', { name: 'Email*' });
  await emailInput.click();
  await emailInput.fill(TARGET_EMAIL);

  console.log('Finding Order...');
  await portalPage.getByRole('button', { name: 'Find Your Order' }).click();

  console.log('Selecting the item to claim: Venice Necklace...');
  const itemToClaim = portalPage.getByText('Venice Necklace').first();
  await itemToClaim.waitFor({ state: 'visible', timeout: 30000 });
  await itemToClaim.click();

  console.log('Selecting Return Reasons...');
  await portalPage.getByRole('button', { name: 'Warranty reason*' }).click();
  await portalPage.getByText('Style is Damaged').click();

  await portalPage.getByRole('button', { name: 'Select...' }).click();
  await portalPage.getByText('Clasp Damage').click();

  console.log('Filling details and uploading image...');
  await portalPage.getByRole('textbox', { name: 'Details*' }).click();
  await portalPage.getByRole('textbox', { name: 'Details*' }).fill('damaged');

  // Handle file upload
  console.log('Locating file upload input...');
  const fileChooserPromise = portalPage.waitForEvent('filechooser');
  await portalPage.getByRole('button', { name: 'Upload file' }).click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles('tests/fixtures/WarrantyImage.png');

  console.log('Waiting 10 seconds for image upload to process...');
  await portalPage.waitForTimeout(10000);

  console.log('Clicking Next...');
  await portalPage.getByRole('button', { name: 'Next' }).click();
  await portalPage.waitForTimeout(3000);

  const submitBtn = portalPage.getByRole('button', { name: 'Submit' });
  console.log('Waiting for Submit button to be visible (longer timeout)...');
  await submitBtn.waitFor({ state: 'visible', timeout: 60000 });
  await submitBtn.click();

  console.log('Claim submitted via Portal!');
  await portalPage.waitForTimeout(5000); // Give it time to show the success screen

  // Optionally close the portal tab
  await portalPage.close();

  // Now return to the main Shopify admin window and proceed to approve it
  console.log('Returning to Admin window to process the new claim...');
  const warrantyTab = frame.getByRole('tab', { name: 'Warranty', exact: true });
  await warrantyTab.waitFor({ state: 'visible', timeout: 15000 });
  await warrantyTab.click();

  await page.waitForTimeout(3000);
  // Reload the iframe/page so the new claim appears at the top
  await page.reload({ waitUntil: 'networkidle' });

  // Re-attach iframe
  await page.waitForSelector('iframe', { timeout: 60000 });
  const freshFrame = page.frameLocator('iframe').first();

  // Go to Warranty tab
  const freshWarrantyLink = await page.getByRole('link', { name: 'Warranty' }).first();
  await freshWarrantyLink.waitFor({ state: 'visible', timeout: 30000 });
  await freshWarrantyLink.click();
  await page.waitForTimeout(3000);
});