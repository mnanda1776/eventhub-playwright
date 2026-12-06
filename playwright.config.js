import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  retries: 1,  
  use: {
    baseURL: 'https://eventhub.rahulshettyacademy.com/',    
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
   /*
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },  
     */      
  ],  
  
});

