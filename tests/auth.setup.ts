import { test as setup, expect } from '@playwright/test';
import { clearUsersTable, clearReviewsTable } from './helpers/dbcleanup';
import { expectValidTestSessionCookie, expectNoTestSessionCookie } from './helpers/cookieValidation';
import path from 'path';

const testClient = process.env.TEST_CLIENT_URL || 'http://localhost:5173';

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup.describe('valid sign up testing', () => {
    setup.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    setup.afterAll(async({ request }) => {
        await clearUsersTable();
    });

    // After each valid sign up test, expect session cookie to exist and to match its intended configurations
    setup.afterEach(async({ context }) => {
        await expectValidTestSessionCookie(context); 
    });

    setup('valid sign up', async({ page, context }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);
    });
});

setup.describe('invalid sign up testing', () => {
    setup.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    setup.afterAll(async({ request }) => {
        await clearUsersTable();
    });
    
    // After each invalid sign up test, expect no test session cookie
    setup.afterEach(async({ context}) => {
        await expectNoTestSessionCookie(context);
    });

    setup('too short password length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('badpassword');
        await page.getByRole('textbox', { name: 'Email' }).fill('badpassword@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('0');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Password should have between 6 and 50 characters.')).toBeVisible();
    });
    
    setup('too long password length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('badpassword');
        await page.getByRole('textbox', { name: 'Email' }).fill('badpassword@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('999999999999999999999999999999999999999999999999999999999999999');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Password should have between 6 and 50 characters.')).toBeVisible();
    });
    
    setup('too short username length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('ba');
        await page.getByRole('textbox', { name: 'Email' }).fill('badusername@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username should have between 3 and 24 non-space characters.')).toBeVisible();
    });

    setup('too long username length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('badusernametestthatiswaytoolong');
        await page.getByRole('textbox', { name: 'Email' }).fill('badusername@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username should have between 3 and 24 non-space characters.')).toBeVisible();
    });

    setup('only spaces username', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('             ');
        await page.getByRole('textbox', { name: 'Email' }).fill('badusername@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username should not have any spaces.')).toBeVisible();
    });

    setup('invalid email for sign up', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('bademail');
        await page.getByRole('textbox', { name: 'Email' }).fill('bademail');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    setup('missing username field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('');
        await page.getByRole('textbox', { name: 'Email' }).fill('nousername');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    setup('missing email field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    setup('missing password field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    setup('sign up with existing account email', async({ page }) => {
        await page.goto(testClient);

        // Begin with a valid sign up
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);
        
        // Sign out and go to sign up page
        await page.getByRole('button', { name: 'Sign Out'}).click();
        await page.goto(`${testClient}/signup`);

        // Attempt to sign up with this existing account's email
        await page.getByRole('textbox', { name: 'Username'}).fill('differentname');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('User already exists. Did you mean to sign in?')).toBeVisible();
    });

    setup('sign up with existing account username', async({ page }) => {
        await page.goto(testClient);

        // Begin with a valid sign up
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);

        await page.getByRole('button', { name: 'Sign Out'}).click();
        await page.goto(`${testClient}/signup`);

        // Attempt to sign up with this existing account's email
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('differentemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username is taken.')).toBeVisible();
    });
});

setup.describe('valid sign in testing', () => {
    setup.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    setup.afterAll(async({ request }) => {
        await clearUsersTable();
    });

    setup.afterEach(async({ context }) => {
        await expectValidTestSessionCookie(context);
    });

    setup('valid sign in', async({ page }) => {
        await page.goto(testClient);

        // Begin with a valid sign up
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('signinaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('signin@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);

        // Sign out, then into the same account
        await page.getByRole('button', { name: 'Sign Out'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('signin@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await page.waitForURL(testClient);
    });
});

setup.describe('invalid sign in testing', () => {
    setup.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    setup.afterAll(async({ request }) => {
        await clearUsersTable();
    });

    setup.afterEach(async({ context }) => {
        await expectNoTestSessionCookie(context);
    });
    
    setup('sign into non-existent account', async({ page }) => {
        await page.goto(testClient);

        await page.getByRole('button', { name: 'Sign In'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('notarealaccount@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByText('Invalid credentials.')).toBeVisible();
    });

    setup('sign in with wrong password', async({ page }) => {
        await page.goto(testClient);

        // Create an account
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('signinaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('signin@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);

        // Attempt sign in with wrong password
        await page.getByRole('button', { name: 'Sign Out'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('signin@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('incorrectpassword');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByText('Invalid credentials.')).toBeVisible();
    });

    setup('sign in with missing email field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign In'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByRole('main', { name: 'signin-page' })).toBeVisible();
    });

    setup('sign in with missing password field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign In'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('signin@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByRole('main', { name: 'signin-page' })).toBeVisible();
    });
});