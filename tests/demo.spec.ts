import { test, expect } from '@playwright/test';

const testClient = process.env.CLIENT_TEST_URL || "http://localhost:5173";

test('page title', async ({ page }) => {
  await page.goto(testClient);

  // Expect a title "to contain" a substring
  await expect(page).toHaveTitle(/dininghallrater/);
});

test('open sign in page', async ({ page }) => {
  // Open the sign in page.
  await page.goto(`${testClient}/signin`);

  // Expects page to have a main element with the name of signin-page.
  await expect(page.getByRole('main', { name: 'signin-page' })).toBeVisible();
});

test('open sign up page', async ({ page }) => {
  // Open the sign up page.
  await page.goto(`${testClient}/signup`);

  // Expects page to have a main element with the name of signup-page.
  await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
});

test('open dashboard page', async ({ page }) => {
  // Open the dashboard page.
  await page.goto(`${testClient}`);

  // Expects page to have a main element with the name of dashboard-page.
  await expect(page.getByRole('main', { name: 'dashboard-page' })).toBeVisible();
});