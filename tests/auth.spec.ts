import { test, expect } from '@playwright/test';
import { clearUsersTable, clearReviewsTable } from './helpers/dbcleanup';
import { expectValidTestSessionCookie, expectNoTestSessionCookie } from './helpers/cookieValidation';

const testClient = process.env.TEST_CLIENT_URL || 'http://localhost:5173';

test.describe('valid sign up testing', () => {
    test.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    test.afterAll(async({ request }) => {
        await clearUsersTable();
    });

    // After each valid sign up test, expect session cookie to exist and to match its intended configurations
    test.afterEach(async({ context }) => {
        await expectValidTestSessionCookie(context); 
    });

    test('valid sign up', async({ page, context }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);
    });
});

test.describe('invalid sign up testing', () => {
    test.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    test.afterAll(async({ request }) => {
        await clearUsersTable();
    });
    
    // After each invalid sign up test, expect no test session cookie
    test.afterEach(async({ context}) => {
        await expectNoTestSessionCookie(context);
    });

    test('too short password length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('badpassword');
        await page.getByRole('textbox', { name: 'Email' }).fill('badpassword@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('0');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Password should have between 6 and 50 characters.')).toBeVisible();
    });
    
    test('too long password length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('badpassword');
        await page.getByRole('textbox', { name: 'Email' }).fill('badpassword@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('999999999999999999999999999999999999999999999999999999999999999');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Password should have between 6 and 50 characters.')).toBeVisible();
    });
    
    test('too short username length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('ba');
        await page.getByRole('textbox', { name: 'Email' }).fill('badusername@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username should have between 3 and 24 non-space characters.')).toBeVisible();
    });

    test('too long username length', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('badusernametestthatiswaytoolong');
        await page.getByRole('textbox', { name: 'Email' }).fill('badusername@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username should have between 3 and 24 non-space characters.')).toBeVisible();
    });

    test('only spaces username', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('             ');
        await page.getByRole('textbox', { name: 'Email' }).fill('badusername@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username should not have any spaces.')).toBeVisible();
    });

    test('invalid email for sign up', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('bademail');
        await page.getByRole('textbox', { name: 'Email' }).fill('bademail');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    test('missing username field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('');
        await page.getByRole('textbox', { name: 'Email' }).fill('nousername');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    test('missing email field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    test('missing password field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByRole('main', { name: 'signup-page' })).toBeVisible();
    });

    test('sign up with existing account email', async({ page }) => {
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
        await page.waitForURL(`${testClient}/signin`);
        await page.goto(`${testClient}/signup`);
    
        // Attempt to sign up with this existing account's email
        await page.getByRole('textbox', { name: 'Username'}).fill('differentname');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('User already exists. Did you mean to sign in?')).toBeVisible();
    });

    test('sign up with existing account username', async({ page }) => {
        await page.goto(testClient);

        // Begin with a valid sign up
        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('testemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);

        await page.getByRole('button', { name: 'Sign Out'}).click();
        await page.waitForURL(`${testClient}/signin`);
        await page.goto(`${testClient}/signup`);

        // Attempt to sign up with this existing account's email
        await page.getByRole('textbox', { name: 'Username'}).fill('testaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('differentemail@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await expect(page.getByText('Username is taken.')).toBeVisible();
    });
});

test.describe('valid sign in testing', () => {
    test.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    test.afterAll(async({ request }) => {
        await clearUsersTable();
    });

    test.afterEach(async({ context }) => {
        await expectValidTestSessionCookie(context);
    });

    test('valid sign in', async({ page }) => {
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

test.describe('invalid sign in testing', () => {
    test.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    test.afterAll(async({ request }) => {
        await clearUsersTable();
    });

    test.afterEach(async({ context }) => {
        await expectNoTestSessionCookie(context);
    });
    
    test('sign into non-existent account', async({ page }) => {
        await page.goto(testClient);

        await page.getByRole('button', { name: 'Sign In'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('notarealaccount@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByText('Invalid credentials.')).toBeVisible();
    });

    test('sign in with wrong password', async({ page }) => {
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

    test('sign in with missing email field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign In'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByRole('main', { name: 'signin-page' })).toBeVisible();
    });

    test('sign in with missing password field', async({ page }) => {
        await page.goto(testClient);
        await page.getByRole('button', { name: 'Sign In'}).click();
        await page.getByRole('textbox', { name: 'Email' }).fill('signin@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('');
        await page.getByRole('button', { name: 'Sign in' }).click();
        await expect(page.getByRole('main', { name: 'signin-page' })).toBeVisible();
    });
});

test.describe('valid account deletion testing', () => {
    test.beforeEach(async({ request }) => {
        await clearUsersTable();
    });

    test.afterAll(async({ request }) => {
        await clearUsersTable();
    });

    test.afterEach(async({ context }) => {
        await expectNoTestSessionCookie(context);
    });

    test('valid account deletion', async({ page }) => {
        await page.goto(testClient);

        await page.getByRole('button', { name: 'Sign Up'}).click();
        await page.getByRole('textbox', { name: 'Username'}).fill('signinaccount');
        await page.getByRole('textbox', { name: 'Email' }).fill('signin@test.com');
        await page.getByRole('textbox', { name: 'Password' }).fill('testpassword12345');
        await page.getByRole('button', { name: 'Create account' }).click();
        await page.waitForURL(testClient);

        await page.getByRole('button', { name: 'Delete Account'}).click();
        await page.waitForURL(`${testClient}/signup`);
    });
});