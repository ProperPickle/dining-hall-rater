import { test as setup, expect } from '@playwright/test';
import { clearUsersTable, clearReviewsTable } from './helpers/dbcleanup.spec';
import path from 'path';

const testClient = process.env.TEST_CLIENT_URL || "http://localhost:5173";

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup.describe('sign up testing', () => {
    setup.afterEach(async({ request }) => {
        await clearUsersTable();
    });
});

/*
setup('valid sign in', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign In'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('tomwu11235@gmail.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('TomTestPassword');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await page.waitForURL(testClient);
        await page.context().storageState({ path: authFile });
    });
*/

