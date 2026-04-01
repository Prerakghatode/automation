import { test, expect } from '@playwright/test';

test.use({
  storageState: 'storageState.json'
});

test('test', async ({ page }) => {
  await page.goto('https://admin.shopify.com/store/gorjana-sandbox/apps/returns-center-by-aftership/returns/rma-list?activeViewID=%22aab4e9b4b9b04d15a86a43053a9163b5%22&filters=%7B%22return_created_at%22%3A%7B%22type%22%3A%22date_range_picker%22%2C%22operator%22%3A%22is_between%22%2C%22values%22%3A%5B%222026-01-26T18%3A30%3A00.000Z%22%2C%222026-02-24T18%3A30%3A00.000Z%22%5D%7D%7D&request_ssr=true&utm_medium=embedded&utm_source=shopify');
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByText('#GORTEST23284').click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: 'Receive items' }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByText('Restock at:').click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().locator('.Polaris-Checkbox__Backdrop.Polaris-Checkbox--hover').click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: 'Stanford' }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: '3295 Laguna Canyon Rd 3295 Laguna Canyon Rd, Suite D, Laguna Beach, California, USA, 92651', exact: true }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: 'Submit' }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: 'Refund', exact: true }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByLabel('refundSheet').getByRole('button', { name: 'Refund' }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: 'Resolve return' }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByText('Send email notification to').click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: 'Confirm' }).click();
  await page.locator('iframe[name="app-iframe"]').contentFrame().getByRole('button', { name: 'Returns', exact: true }).click();
});