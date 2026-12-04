# Difference between Core Playwright package and Playwright test runner package

## Core Playwright package

- (playwright / playwright-core): The browser automation engine that opens browsers, clicks buttons, fills forms, and reads pages. Used for General browser scripts, scraping, or plugging Playwright into another test setup.


## Playwright Test Runner package

- (@playwright/test): Playwright's built-in testing framework on top of the core engine. It provides Ready-made test() and expect() functions, automatic browser/page setup per test ({ page }), retries, parallel test runs, screenshots/traces, and HTML reports. It is created with npm init playwright, configured in playwright.config.js (or .ts), and run with npx playwright test.
 








