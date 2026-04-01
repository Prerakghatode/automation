# Return_Restock_OPM Test Plan

## Application Overview

This test plan covers the Return_Restock_OPM scenario which involves receiving returned items, restocking them at a specific location, issuing a refund, and resolving the return in the AfterShip Returns Center.

## Test Scenarios

### 1. Return and Restock Suite

**Seed:** `tests/seed.spec.ts`

#### 1.1. Scenario: Return_Restock_OPM

**File:** `tests/Return_Restock_OPM.spec.ts`

**Steps:**
  1. Navigate to the AfterShip Returns Center RMA list page.
    - expect: The AfterShip RMA list page should load.
  2. Locate and click on order GORTEST23924.
    - expect: The order details should open.
  3. Click 'Receive items'.
    - expect: The Receive items panel should appear.
  4. Handle restock: Check 'Restock at' and select location '3295 Laguna Canyon Rd'.
    - expect: The restock checkbox should be checked and location '3295 Laguna Canyon Rd' selected.
  5. Submit the receive items form.
    - expect: The items should be marked as received.
  6. Initiate refund by clicking 'Refund'.
    - expect: The refund process should be initiated.
  7. Confirm the refund in the side drawer.
    - expect: The refund should be processed.
  8. Resolve the return and confirm resolution.
    - expect: The return should be resolved.
  9. Navigate back to the list and reload.
    - expect: The RMA list should be updated.
