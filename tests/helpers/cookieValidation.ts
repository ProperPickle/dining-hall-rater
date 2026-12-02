/* Checks if existing session cookie matches the following configurations that were set in the backend:
httpOnly: true,
sameSite: 'strict'
maxAge: 30 * 24 * 60 * 60 * 1000
*/

import { expect } from '@playwright/test';

export async function expectValidTestSessionCookie(context) {
    const cookies = await context.cookies(); // Grab cookies from context
    const sessionCookie = cookies.find(c => c.name === 'token'); // Find the httpOnly cookie in localStorage that was created upon a successful sign up

    // Valid cookie: must exist and match the intended configurations
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie.httpOnly).toBe(true);
    expect(sessionCookie.sameSite).toBe('Strict');
    expect(sessionCookie.expires).toBeLessThanOrEqual(30 * 24 * 60 * 60 * 1000); // Max remaining token expiration time
}

export async function expectNoTestSessionCookie(context) {
    const cookies = await context.cookies();
    const sessionCookie = cookies.find(c => c.name === 'token');

    expect(sessionCookie).toBeUndefined();
}