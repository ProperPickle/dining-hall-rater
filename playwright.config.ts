import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import dotenv from 'dotenv';

/**
 * See https://playwright.dev/docs/test-configuration.
 */

// Load env variables from the .env.test file
dotenv.config({ path: path.resolve(__dirname, '.env.test') });
const testJWTSecret = process.env.TEST_JWT_SECRET;
const testPort = process.env.TEST_SERVER_PORT || '3001';
const testClient = process.env.TEST_CLIENT_URL || 'http://localhost:5173';
const testDatabase = process.env.TEST_DATABASE_URL || "errorful connection string";
const frontendDir = path.resolve(__dirname, './DiningHallRaterFrontend');
const backendDir = path.resolve(__dirname, './DiningHallRaterBackend');

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },

    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },

    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
    },
  ],

  /* Run your local dev server before starting the tests */
  webServer: [
     {
      name: 'Backend',
      command: process.env.CI ? 'npm start' : 'npm run dev',
      url: `http://localhost:${testPort}/api/auth/health`,
      cwd: backendDir,
      reuseExistingServer: !process.env.CI,
      env: {
        JWT_SECRET: testJWTSecret,
        PORT: testPort,
        CLIENT_URL: testClient,
        DATABASE_URL: testDatabase
        },
      stdout: 'pipe',
      stderr: 'pipe',
    },
    {
      name: 'Frontend',
      command: 'npm run dev',
      url: testClient,
      cwd: frontendDir,
      reuseExistingServer: !process.env.CI,
      env: {
        ...process.env,
        VITE_API_TARGET_URL: `http://localhost:${testPort}`
        },
      stdout: 'pipe',
      stderr: 'pipe',
    }
  ]
  
});
