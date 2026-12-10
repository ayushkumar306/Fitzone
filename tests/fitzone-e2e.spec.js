const { test, expect } = require('@playwright/test');

const API_URL = process.env.E2E_API_URL || 'http://localhost:5000/api';

test.describe('FitZone E2E Critical Flows', () => {
  test('ACCESS-CONTROL-002: visiting protected member dashboard routes while logged out immediately redirects to /login', async ({
    page,
  }) => {
    await page.context().clearCookies();
    await page.goto('/login');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    const protectedRoutes = [
      '/dashboard',
      '/dashboard/history',
      '/dashboard/payments',
      '/dashboard/profile',
    ];

    for (const route of protectedRoutes) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/login/);
      await expect(page.locator('#login-email')).toBeVisible();
      // Ensure no protected dashboard content is rendered
      await expect(page.getByText(/Member Dashboard/i)).toHaveCount(0);
    }
  });

  test('AUTHENTICATION-001: invalid password shows visible error and keeps user on /login; valid credentials log in', async ({
    page,
    request,
  }) => {
    const isCI = Boolean(process.env.CI);
    let email = process.env.E2E_USER_EMAIL || 'fitzone.invalid.check@example.com';
    const validPassword = process.env.E2E_USER_PASSWORD || 'ValidPassword123';

    if (!isCI) {
      email = `fitzone.auth.${Date.now()}@example.com`;
      const regRes = await request.post(`${API_URL}/auth/register`, {
        data: {
          name: 'QA Auth User',
          email,
          phone: '9876543210',
          password: validPassword,
          confirmPassword: validPassword,
        },
      });
      expect(regRes.ok()).toBeTruthy();
    }

    await page.goto('/login');
    await page.fill('#login-email', email);
    await page.fill('#login-password', 'WrongPassword999');
    await page.click('button[type="submit"]');

    const alert = page.locator('[role="alert"]');
    await expect(alert).toBeVisible({ timeout: isCI ? 35000 : 10000 });
    await expect(alert).not.toBeEmpty();
    await expect(page).toHaveURL(/\/login/);

    if (!isCI || (process.env.E2E_USER_EMAIL && process.env.E2E_USER_PASSWORD)) {
      // Now submit valid credentials
      await page.fill('#login-password', validPassword);
      await page.click('button[type="submit"]');

      await expect(page).toHaveURL(/\/dashboard/);
    }
  });

  test('PAYMENT-003: newly registered member can select Monthly plan and trigger Razorpay checkout order creation', async ({
    page,
  }) => {
    test.skip(
      Boolean(process.env.CI),
      'Skipped in CI to avoid polluting production MongoDB with test users'
    );
    const email = `fitzone.qa.${Date.now()}@example.com`;
    const password = 'QaPassword123';

    await page.goto('/register');
    await page.fill('#reg-name', 'QA Payment User');
    await page.fill('#reg-email', email);
    await page.fill('#reg-phone', '9876543210');
    await page.fill('#reg-password', password);
    await page.fill('#reg-confirm', password);
    await page.check('#reg-terms');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/membership');
    const monthlyLink = page.locator('a[href="/checkout?plan=monthly"]').first();
    await expect(monthlyLink).toBeVisible();
    await monthlyLink.click();

    await expect(page).toHaveURL(/\/checkout\?plan=monthly/);

    const payBtn = page.getByRole('button', { name: /PAY WITH RAZORPAY/i });
    await expect(payBtn).toBeVisible();
    await expect(payBtn).toBeEnabled();

    const orderPromise = page.waitForResponse(
      (res) => res.url().includes('/api/payments/create-order') && res.request().method() === 'POST'
    );

    await payBtn.click();

    const orderRes = await orderPromise;
    expect(orderRes.status()).toBe(201);
    const orderJson = await orderRes.json();
    expect(orderJson.success).toBeTruthy();
    expect(orderJson.order?.orderId).toBeTruthy();

    // Verify Razorpay Checkout modal/iframe opens cleanly
    const razorpayFrame = page.locator('iframe.razorpay-checkout-frame, .razorpay-container');
    await expect(razorpayFrame.first()).toBeVisible({ timeout: 15000 });
  });
});
