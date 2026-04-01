# Order Create Web Storefront

## Application Overview

Automates the process of creating a new order on the gorjana-sandbox storefront, starting from search and ending at the thank-you page.

## Test Scenarios

### 1. Storefront Flow

**Seed:** `tests/seed.spec.ts`

#### 1.1. Search and Purchase Venice Necklace

**File:** `tests/Order_Create_Web.spec.ts`

**Steps:**
  1. Navigate to https://gorjana-sandbox.myshopify.com
    - expect: Storefront home page is visible.
  2. Click Search and enter 'Venice Necklace'
    - expect: Search input is visible.
  3. Select 'Venice Necklace' from results
    - expect: Product page for Venice Necklace is loaded.
  4. Click 'Add to bag' or 'Add to cart'
    - expect: Item is added to cart/bag.
  5. Proceed to Checkout
    - expect: Checkout page is loaded.
  6. Enter email, name, and address (325 West 15th Street, New York)
    - expect: Shipping information fields are filled.
  7. Enter test credit card details (4242...)
    - expect: Payment fields are filled.
  8. Click 'Pay now' and wait for success
    - expect: Order confirmation/Thank you page is reached.
