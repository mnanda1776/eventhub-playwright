import  {test, expect } from '@playwright/test';

test('Login and create 2 bookings', async({ page }) => {

  // ====================================================================================
  // TEST DATA
  // ====================================================================================

  const firstCustomer = {
        name: 'Lefty Lucy',
        email: 'test1@gmail.com',
        phone: '1232341234'
  };

  const secondCustomer = {
        name: 'Righty Tighty',
        email: 'test2@gmail.com',
        phone: '1232341234'
  };

  let firstBooking;
  let secondBooking;
  let firstCard;
  let secondCard;
    
  // Capture booking information from confirmation page 
  async function captureBooking(eventTitle, customer) {    

    const bookingRef = (await page.locator('.booking-ref').textContent())?.trim() ?? '';
    const confirmValues = page.locator('.flex.justify-between span.text-gray-900');
    const ticketCount = (await confirmValues.nth(3).textContent())?.trim() ?? '';                               
    const total = (await confirmValues.nth(4).textContent())?.trim() ?? '';  

    return { 
      eventTitle,
      bookingRef,
      ticketCount,
      total,
      customerEmail: customer.email
    };
  }  
  
  //Locate Booking Card using Booking Reference only
  async function findBookingCard(bookingRef) {

    const card = page.getByTestId('booking-card').filter({ hasText: bookingRef });
    await expect(card).toHaveCount(1);

    return card;    
  }
    

  // Verify booking card information.
  async function validateBookingCard(card, booking) {

    await expect(card).toBeVisible();
    await expect(card.getByText('confirmed', { exact: true })).toBeVisible();
    await expect(card.locator('h3')).toContainText(booking.eventTitle);
    await expect(card.getByText(
            new RegExp(`\\b${booking.ticketCount}\\s*tickets?\\b`,'i'))).toBeVisible();
    await expect(card.locator('p.text-indigo-700')).toHaveText(booking.total);

  }
  
  // Open booking details from the matched booking card
  async function openBookingDetails(card) {

    const detailsLink = card.getByRole('link', 
                                  { name: /view details|view booking|details/i });
    await expect(detailsLink).toBeVisible();
    await detailsLink.click();
    await expect(page).toHaveURL(/\/bookings\/\d+/);  

  }
    

// ====================================================================================
// Login in
// ====================================================================================

  await test.step('Login to eventhub', async () => {
  await page.goto('/login');
  await page.getByRole('textbox', { name: 'Email' }).fill('1001@gmail.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('Playwright21!');
  await page.getByRole('button', { name: 'Sign In' }).click();

  await page.getByRole('link', {name: 'Browse Events →'}).click();
  await expect(page).toHaveURL(/\/events$/);

  });

// ====================================================================================
// Create First Booking
// World, Conference, Hyderabad, Quantity 1
// ====================================================================================

  await test.step('Create first booking - World Tech Summit', async () => {

  // Filter event card
    await page.getByRole('textbox', {name: 'Search events, venues…'}).fill('World');
    await page.getByRole('combobox').first().selectOption('Conference');
    await page.getByRole('combobox').nth(1).selectOption('Hyderabad');

  // Get matching event
    const firstMatchingCard = page.locator('article[id*="card"]')
                                      .filter({ hasText: /World Tech Summit/i });
    await expect(firstMatchingCard).toBeVisible();

  //Book now
    await firstMatchingCard.getByTestId('book-now-btn').click();
    await expect(page).toHaveURL(/\/events\/\d+/);

  // Confirm quantity is 1
    await expect(page.locator('#ticket-count')).toHaveText('1');

  // Enter customer details
    await page.getByRole('textbox', { name: 'Full Name*' }).fill(firstCustomer.name);
    await page.getByTestId('customer-email').fill(firstCustomer.email);
    await page.getByRole('textbox', { name: 'Phone Number*' }).fill(firstCustomer.phone);

  // Checkout
    await page.getByRole('button', { name: 'Confirm Booking' }).click();
    await expect(page.getByRole('heading', 
                               { name: 'Booking Confirmed! 🎉' })).toBeVisible();

  // Capture first booking 
    const returnedTitle = (await page.getByRole('heading', { name: 'World Tech Summit' })
                                   .textContent())?.trim() ?? '';

    firstBooking = await captureBooking(returnedTitle, firstCustomer);

    console.log('First Booking: ', firstBooking);

  // Verify first booking
    expect(firstBooking.eventTitle).toBe('World Tech Summit');
    expect(firstBooking.bookingRef).not.toBe('');
    expect(firstBooking.ticketCount).toBe('1');
    expect(firstBooking.customerEmail).toBe(firstCustomer.email);

  });

// ====================================================================================
// Create Second Booking
// Dilli, Festival, Delhi, Quantity 2
// ====================================================================================

  await test.step('Create second booking - Dilli Diwali Mela', async () => {

    // Return to Events catalog
    await page.getByRole('button', { name: 'Browse More Events' }).click();
    await expect(page).toHaveURL(/\/events$/);

    // Filter event card
    await page.getByRole('textbox', { name: 'Search events, venues…' }).fill('Dilli');

    //URL updates live as you type into the search box to filter card
    await expect(page).toHaveURL(/\/events\?search=Dilli$/);

    await page.getByRole('combobox').first().selectOption('Festival');
    await page.getByRole('combobox').nth(1).selectOption('Delhi');

    // Wait for filtered card to appear, then click Book Now
    const secondMatchingCard = page.locator('article[id*="card"]')
                                   .filter({ hasText: /Dilli Diwali Mela/i });
    await expect(secondMatchingCard).toBeVisible();

    await secondMatchingCard.getByTestId('book-now-btn').click();      

    // Increase ticket quantity to 2
    await page.getByRole('button', { name: '+' }).click();

    // Confirm quantity is 2
    await expect(page.locator('#ticket-count')).toHaveText('2');

    // Enter customer details
    await page.getByRole('textbox', {name: 'Full Name*'}).fill(secondCustomer.name);
    await page.getByTestId('customer-email').fill(secondCustomer.email);
    await page.getByRole('textbox', {name: 'Phone Number*'}).fill(secondCustomer.phone);

    // Checkout
    await page.getByRole('button', {name: 'Confirm Booking'}).click();
    await expect(page.getByRole('heading', 
                              { name: 'Booking Confirmed! 🎉' })).toBeVisible();

    // Capture second booking 
    const returnedTitle = (await page.getByRole('heading',{name: 'Dilli Diwali Mela'})
                                   .textContent())?.trim() ?? '';

    secondBooking = await captureBooking(returnedTitle, secondCustomer);

    console.log('Second Booking: ', secondBooking);

  // Verify second booking
    expect(secondBooking.eventTitle).toBe('Dilli Diwali Mela');
    expect(secondBooking.bookingRef).not.toBe('');
    expect(secondBooking.ticketCount).toBe('2');
    expect(secondBooking.customerEmail).toBe(secondCustomer.email);

  });

// ====================================================================================
// View My Bookings 
// ====================================================================================
  
  await test.step('Locate both bookings using booking references', async () => {

    await page.getByTestId('nav-bookings').click();
    await expect(page).toHaveURL(/\/bookings$/);

    // Find first booking by reference
    firstCard = await findBookingCard(firstBooking.bookingRef);

    // Find second booking by reference
    secondCard = await findBookingCard(secondBooking.bookingRef);

    // Confirm both cards are visible and confirmed
    await expect(firstCard).toBeVisible();
    await expect(secondCard).toBeVisible();
    await expect(firstCard.getByText('confirmed', { exact: true })).toBeVisible();
    await expect(secondCard.getByText('confirmed', { exact: true })).toBeVisible();

  });

// ====================================================================================
// Validate Both Booking Cards
// ====================================================================================  

  await test.step('Validate booking cards against stored card data', async () => {

  // First booking card
    await validateBookingCard(firstCard, firstBooking);

  // Second booking card
    await validateBookingCard(secondCard, secondBooking);

  });

// ====================================================================================
// First booking details page
// ====================================================================================  

  await test.step('Validate first booking details', async () => {

    // Open first booking from its matched card
    await openBookingDetails(firstCard);

    // Validate booking reference in breadcrumb/header
    await expect(page.getByText(firstBooking.bookingRef, 
                                { exact: false }).first()).toBeVisible();

    // Validate event title
    await expect(page.getByRole('heading', 
                       { name: firstBooking.eventTitle })).toBeVisible();

    // Validate customer email
    await expect(page.getByText(firstBooking.customerEmail,
                                         { exact: true })).toBeVisible();

    // Validate payment summary
    await expect(page.getByText(firstBooking.ticketCount, { exact: true })).toBeVisible();
    await expect(page.locator('span.text-lg.font-bold.text-indigo-700'))
                     .toHaveText(firstBooking.total);

    // Validate numeric booking ID in URL
    const firstDetailURL = page.url();
    const firstBookingId = firstDetailURL.match(/\/bookings\/(\d+)/)?.[1];
    expect(firstBookingId).toBeDefined();
    expect(firstBookingId).toMatch(/^\d+$/);
    console.log('First Booking Id: ', firstBookingId);

  });

// ====================================================================================
// Second booking detail page
// ====================================================================================  

await test.step('Return to My Bookings and validate second booking', async () => {

  // Return to My Bookings.
  await page.getByTestId('nav-bookings').click();
  await expect(page).toHaveURL(/\/bookings$/);

  // Re-find second booking by reference.
  secondCard = await findBookingCard(secondBooking.bookingRef);
  await expect(secondCard).toBeVisible();

  // Open second booking details.
  await openBookingDetails(secondCard);

  // Validate second booking reference.
  await expect(page.getByText(secondBooking.bookingRef, 
                                          { exact: false }).first()).toBeVisible();
            
  // Validate event title.
  await expect(page.getByRole('heading', 
                                { name: secondBooking.eventTitle })).toBeVisible();
            
  // Validate ticket quantity = 2.
  // Validate payment summary
  await expect(page.getByText(secondBooking.ticketCount, { exact: true })).toBeVisible();
  await expect(page.locator('span.text-lg.font-bold.text-indigo-700'))
                     .toHaveText(secondBooking.total);
            
  console.log('Second Booking Detail Validation Completed');

  });   

});  
