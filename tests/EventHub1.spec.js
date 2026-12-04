import  {test, expect } from '@playwright/test';

const BASE_URL = 'https://eventhub.rahulshettyacademy.com';

// Create a first test that opens the EventHub login page (/login).
test('Open Login page', async({page})=> {
  await page.goto(`${BASE_URL}/login`);
  await expect(page.getByRole('heading', { name: 'Sign in to EventHub' }))
                                           .toBeVisible();
  await expect(page.getByPlaceholder('you@email.com')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();

  // Assert the Password field is visible, URL contains /login,
  // Sign in to EventHub heading is still visible.
  await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
  await expect (page).toHaveURL(/\/login/);
  await expect(page.getByRole('heading', { name: 'Sign in to EventHub' }))
                                                               .toBeVisible();

  


});

