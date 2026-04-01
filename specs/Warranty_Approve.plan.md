# Test Plan: Warranty_Approve

## Overview
This scenario covers the approval and processing of a warranty claim in the AfterShip Returns Center within the Shopify Admin.

## Suite: Warranty Management
- **Seed File**: `tests/auth.setup.ts` (for authentication state)

### Test: Approve and Process Warranty Claim
- **File**: `tests/Warranty_Approve.spec.ts`
- **Steps**:
  1. **Navigate** to Shopify Admin AfterShip Warranty Claims list.
  2. **Select** the most recent warranty claim (e.g., for order 23985).
  3. **Approve** the claim.
  4. **Process** the claim by issuing store credit (Shopify gift card).
  5. **Mark as resolved**.
  6. **Verify** status update and return to list.

## Expected Results
- Warranty claim status changes from "Pending" to "Approved" then "Resolved".
- Store credit is issued to the customer.
