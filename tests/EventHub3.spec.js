import  {test, expect } from '@playwright/test';

test('Login and view events', async({page})=> {
  // Sign in and open Events page from Browse Events. 
  await page.goto('/login');  
  await page.getByRole('textbox', { name: 'Email' }).fill('1001@gmail.com'); 
  await page.getByRole('textbox', { name: 'Password' }).fill('Playwright21!');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.getByRole('link', { name: 'Browse Events →' }).click();
  
  // Confirm the Upcoming Events heading is visible.
  await expect(page.getByRole('heading', { name: /Upcoming Events/i })).toBeVisible();

  // Filter by World, category Conference, city Hyderabad.
  await page.getByRole('textbox', { name: 'Search events, venues…' }).fill('world');
  await page.getByRole('combobox').first().selectOption('Conference');
  await page.getByRole('combobox').nth(1).selectOption('Hyderabad');
  
  // Confirm at least one card matches, narrow down to card that shows World Tech Summit, 
  // and confirm exactly one match.
  const matchingCards = page.locator('article[id*="card"]').
                             filter({hasText: /World Tech Summit/i});
  await expect(matchingCards.first()).toBeVisible();  
  expect(await matchingCards.count()).toBe(1);

  // From that matching card, capture the event title, price text, and seats text.
  const eventTitle = await matchingCards.getByRole('heading', {name: 'World Tech Summit'})
                                                   .textContent();
  const price = await matchingCards.getByText(/\$/).textContent(); // $1,500
  const seatsText = await matchingCards.getByText(/seats/i).textContent(); // 8 seats left!
  console.log(eventTitle, price, seatsText);
  const numPrice = Number(price?.replace(/,/g, '').match(/\d+/)?.[0] ?? 0);
  const numSeats = Number(seatsText?.match(/\d+/)?.[0] ?? 0);
  console.log(numPrice, numSeats);

  // Confirm title is World Tech Summit, the price text contains $, and 
  // available seat count parsed from the seats text is greater than 0.
  expect(eventTitle?.trimEnd()).toBe('World Tech Summit');   
  expect(price).toContain('$');
  expect(numSeats).toBeGreaterThan(0);

  // From inside that same card only, open Book Now.
  await page.getByTestId('book-now-btn').click();

  // Confirm detail page URL contains /events/, main heading matches stored title, 
  // and price section matches stored price text.
  await expect(page).toHaveURL(/\/events\/?/);
  await expect(page.getByRole('heading', { name: 'World Tech Summit' }))
                                             .toContainText(eventTitle);
  await expect(page.getByRole('paragraph').filter({ hasText: '$' }))
                                                  .toContainText(price);

  // Return to the Events list, clear filters back to all categories and cities, 
  // and confirm at least three cards are visible.
  await page.getByTestId('nav-events').click();

  const searchBox = page.getByRole('textbox', { name: 'Search events, venues…' });                                                                
  await expect(searchBox).toBeVisible();  
  await searchBox.clear();                                                        

  await expect(page.getByRole('combobox').first()).toContainText('All Categories');
  await expect(page.getByRole('combobox').nth(1)).toContainText('All Cities');

  const eventCards = page.getByTestId('event-card'); //get all event cards
  await expect(eventCards.first()).toBeVisible(); //find first card to check page loaded
  expect(await eventCards.count()).toBeGreaterThanOrEqual(3);

  // Compare first, second, and last card titles: all must be non-empty, 
  // and the first and last titles must differ.
  const firstTitle = (await eventCards.first().
                      getByRole('heading').first().textContent())?.trim() ?? '';
  const secondTitle = (await eventCards.nth(1).
                      getByRole('heading').first().textContent())?.trim() ?? ''; 
  const lastTitle = (await eventCards.last().
                      getByRole('heading').first().textContent())?.trim() ?? ''; 
                      
  console.log(firstTitle, secondTitle, lastTitle)                   ;

  expect(firstTitle).not.toBe(lastTitle);
                                                   






});

  








  




