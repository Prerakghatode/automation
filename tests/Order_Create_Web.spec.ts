import { test, expect } from '@playwright/test';

// Variables for the Order_Create_Web scenario
const SEARCH_QUERY = 'Venice Necklace';
const CUSTOMER_EMAIL = 'prerak.ghatode@hotwaxsystems.com';
const FIRST_NAME = 'Prerak';
const LAST_NAME = 'Ghatode';
const SHIPPING_ADDRESS = 'West 15th Street';

test.use({
    storageState: 'storageState.json'
});

test('Scenario: Order_Create_Web - Storefront Order Creation', async ({ page }) => {
    test.setTimeout(300000); // 5 minutes

    console.log('Navigating to Shopify Admin - AfterShip Returns...');
    await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list', { waitUntil: 'load', timeout: 90000 });

    console.log('Waiting for sidebar to load...');
    const onlineStoreLink = page.getByRole('link', { name: 'Online Store' });
    await onlineStoreLink.waitFor({ state: 'visible', timeout: 30000 });

    console.log('Clicking Online Store in sidebar...');
    await onlineStoreLink.click();

    console.log('Opening Storefront (View your store)...');
    const storefrontPromise = page.waitForEvent('popup');

    // As seen in the screenshot, "View your store" is a primary button on the Themes page.
    // We try to click it directly first, then try iframes.
    const viewStoreLink = page.getByRole('link', { name: 'View your store' });
    const viewStoreLinkInFrame = page.frameLocator('iframe').locator('a:has-text("View your store")').first();

    console.log('Waiting for "View your store" link...');
    try {
        // We'll wait for either the main page or an iframe to have the link
        await Promise.race([
            viewStoreLink.waitFor({ state: 'visible', timeout: 15000 }),
            viewStoreLinkInFrame.waitFor({ state: 'visible', timeout: 15000 })
        ]);

        if (await viewStoreLink.isVisible()) {
            console.log('Found "View your store" on main page.');
            await viewStoreLink.click();
        } else {
            console.log('Clicking "View your store" inside iframe.');
            await viewStoreLinkInFrame.click();
        }
    } catch (e) {
        console.log('Wait failed, attempting emergency click on any visible "View your store" text...');
        await page.locator('a:has-text("View your store")').first().click().catch(() => { });
    }

    const storefrontPage = await storefrontPromise;
    await storefrontPage.waitForLoadState('load');

    console.log('Browsing Storefront...');
    // Handle password page if it appears
    if (storefrontPage.url().includes('/password')) {
        console.log('Password page detected. Entering password...');
        const passwordInput = storefrontPage.locator('input[name="password"], #Password').first();
        if (await passwordInput.isVisible({ timeout: 10000 })) {
            await passwordInput.fill('gorjana');
            await storefrontPage.keyboard.press('Enter');
            await storefrontPage.waitForNavigation({ waitUntil: 'networkidle' });
        }
    }

    console.log('Searching for product: ' + SEARCH_QUERY);
    await storefrontPage.getByRole('link', { name: 'Search' }).click();
    await storefrontPage.getByRole('combobox', { name: 'Search' }).fill(SEARCH_QUERY);
    await storefrontPage.getByRole('combobox', { name: 'Search' }).press('Enter');

    console.log('Selecting product from search results...');
    await storefrontPage.getByRole('link', { name: 'Venice Necklace, 17 in., 18k' }).first().click();

    console.log('Adding to bag...');
    const addToBagButton = storefrontPage.getByRole('button', { name: 'Add to bag' });
    await addToBagButton.waitFor({ state: 'visible' });
    await addToBagButton.click();

    console.log('Proceeding to Checkout...');
    // Wait for drawer and click Proceed to Checkout
    const proceedToCheckout = storefrontPage.getByRole('button', { name: 'Proceed to Checkout' });
    await proceedToCheckout.waitFor({ state: 'visible' });
    await proceedToCheckout.click();

    console.log('Handling Checkout Page...');
    await storefrontPage.waitForURL(/.*checkout.*/, { timeout: 60000 });

    // Handle Shop Pay modal if it appears
    const closeShopPay = storefrontPage.getByTestId('authorize-modal-close-button');
    if (await closeShopPay.isVisible({ timeout: 10000 }).catch(() => false)) {
        await closeShopPay.click();
    }

    console.log('Filling shipping information...');
    const emailInput = storefrontPage.getByRole('textbox', { name: 'Email' });
    await emailInput.fill(CUSTOMER_EMAIL);

    await storefrontPage.getByRole('textbox', { name: 'First name' }).fill(FIRST_NAME);
    await storefrontPage.getByRole('textbox', { name: 'Last name' }).fill(LAST_NAME);

    const addressInput = storefrontPage.getByRole('combobox', { name: 'Address' });
    await addressInput.fill(SHIPPING_ADDRESS);
    // Select address from suggestions
    await storefrontPage.getByText('Street, New York, NY, USA').first().click();

    // Fill ZIP if required
    const zipInput = storefrontPage.getByRole('textbox', { name: 'ZIP code' });
    if (await zipInput.isVisible({ timeout: 5000 }).catch(() => false)) {
        await zipInput.fill('10001');
    }

    console.log('Filling payment details...');
    // Credit card fields are in iframes
    await storefrontPage.frameLocator('iframe[name^="card-fields-number"]').getByRole('textbox', { name: 'Card number' }).fill('4242 4242 4242 4242');
    await storefrontPage.frameLocator('iframe[name^="card-fields-expiry"]').getByRole('textbox', { name: 'Expiration date' }).fill('04 / 26');
    await storefrontPage.frameLocator('iframe[name^="card-fields-verification_value"]').getByRole('textbox', { name: 'Security code' }).fill('123');

    console.log('Placing order...');
    const payNowButton = storefrontPage.getByRole('button', { name: 'Pay now' });
    await payNowButton.click();

    // Check for phone number requirement
    const phoneInput = storefrontPage.getByRole('textbox', { name: 'Phone' });
    if (await phoneInput.isVisible({ timeout: 5000 }).catch(() => false)) {
        await phoneInput.fill('(952) 296-9009');
        await payNowButton.click();
    }

    console.log('Waiting for Thank You page...');
    await storefrontPage.waitForURL(/.*thank-you.*/, { timeout: 120000 });
    console.log('Order successfully created!');

    // Success screenshot
    await storefrontPage.screenshot({ path: 'order-success-final.png' });
});
