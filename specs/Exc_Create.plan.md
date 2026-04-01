# Exc_Create Test Plan

## Application Overview

This test plan covers the **Exc_Create** scenario, which involves initiating an exchange return request for a specific order via the AfterShip Returns Center in Shopify Admin and completing the process in the customer-facing returns portal.

## Test Scenarios

### 1. Exchange Creation Suite

**Seed:** `tests/seed.spec.ts`

#### 1.1. Scenario: Exc_Create - Exchange Return Creation
**File:** `tests/Exc_Create.spec.ts`

**Steps:**
1.  **Navigate to AfterShip Returns Center**:
    -   Go to the RMA list page in Shopify Admin.
    -   *Expect*: The RMA list page should load within the Shopify Admin iframe.
2.  **Initiate Create Request**:
    -   Click the "Create request" button.
    -   *Expect*: The "Create return request" modal/drawer should appear.
3.  **Enter Order Details**:
    -   Input Order Number (e.g., 24005) and Customer Email.
    -   *Expect*: Fields should be filled correctly.
4.  **Open Returns Portal**:
    -   Click "Create" and wait for the customer-facing returns portal to open in a new tab.
    -   *Expect*: The returns portal should load with the order details.
5.  **Select Item for Return**:
    -   Select an item from the order to return.
    -   *Expect*: The item selection should be confirmed.
6.  **Provide Return Reason**:
    -   Select a reason for the return (e.g., "Style is Damaged" -> "The chain is damaged").
    -   *Expect*: The reason should be selected.
7.  **Choose Resolution**:
    -   Select "Exchange for the same item" or "Exchange for other items".
    -   *Expect*: The exchange flow should be initiated.
8.  **Select Exchange Variant**:
    -   Choose the desired variant (color, size, etc.) and confirm selection.
    -   *Expect*: The variant should be selected and added to the exchange.
9.  **Proceed to Shipping**:
    -   Click "Next" to move to shipping method selection.
    -   *Expect*: Shipping options should be displayed.
10. **Select Shipping Method**:
    -   Choose "Ship with a returns label".
    -   *Expect*: Shipping method should be selected.
11. **Submit and Pay**:
    -   Proceed to the final step and click "Pay and submit".
    -   *Expect*: A checkout/confirmation page should open.
12. **Complete Shopify Checkout**:
    -   Complete the order in the Shopify Checkout page.
    -   *Expect*: The confirmation page should display a success message and the return status should be updated.
