import  {test, expect } from '@playwright/test';

/* A page fixture gives one ready-to-use page, whereas a browser context is a 
separate session container, and a fresh context starts with isolated state. */

test('Open Login page and enter email id', async({page, browser})=> {
  // opens /login using the configured base URL
  await page.goto('/login');

  // Assert page title matches EventHub, email field is visible, Sign In button is visible.
  await expect(page).toHaveTitle(/EventHub/);
  await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();

  // fill email field with beginner@sample.com, 
  // confirm the same field still shows that value.
  await page.getByRole('textbox', { name: 'Email' }).fill('beginner@sample.com');
  await expect(page.locator('input#email')).toHaveValue('beginner@sample.com');

  // create fresh browser context and page, open login page with full application URL, 
  // and confirm Sign in to EventHub heading is visible while email field starts empty.
  const context = await browser.newContext();
  const newPage = await context.newPage();
  await newPage.goto('https://eventhub.rahulshettyacademy.com/login');
  await expect(newPage.getByRole('heading', { name: 'Sign in to EventHub' }))
                                                               .toBeVisible();
  await expect(newPage.locator('input#email')).toHaveValue('');
  await context.close();

});

