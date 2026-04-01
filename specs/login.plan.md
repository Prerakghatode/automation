# AfterShip Login Automation Plan

This plan defines the implementation details for the reusable AfterShip login automation.

## Proposed Changes

### Configuration
- Update `playwright.config.ts` to introduce a `setup` project.
- Point the test projects to use a stored state, `playwright/.auth/user.json`.

### Page Objects
- Create `pages/LoginPage.ts` for the AfterShip login page.
- Locators to use based on browser inspection:
  - Email Input: `input[name="username"]`
  - Password Input: `input[name="password"]`
  - Submit Button: `button#submit-button`

### Authentication Setup
- Create `tests/auth.setup.ts`.
- Logs into AfterShip using the provided URL, email, and password.
- Stores the authentication state to `playwright/.auth/user.json`, ensuring subsequent tests can reuse the authenticated session.

## Verification
- Execute the setup to verify the generation of `playwright/.auth/user.json`.
