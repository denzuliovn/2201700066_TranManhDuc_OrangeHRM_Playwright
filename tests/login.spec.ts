import { test, expect } from '@playwright/test';
import users from '../test-data/users.json';

const LOGIN_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';

for (const user of users) {
  test(`${user.description}`, async ({ page }) => {
    await page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByPlaceholder('Username')).toBeVisible({ timeout: 30000 });

    // Nhap username va password
    if (user.username) {
      await page.getByPlaceholder('Username').fill(user.username);
    }
    if (user.password) {
      await page.getByPlaceholder('Password').fill(user.password);
    }

    // Nhan nut Login
    await page.getByRole('button', { name: 'Login' }).click();

    if (user.expectedResult === 'success') {
      // Kiem tra chuyen huong den dashboard
      await page.waitForURL(/.*dashboard.*/, { timeout: 30000 });
      await expect(page.locator(user.expectedElement!)).toBeVisible({ timeout: 15000 });
    } else {
      // Kiem tra thong bao loi
      await expect(page.getByText(user.expectedError!)).toBeVisible({ timeout: 15000 });
    }
  });
}
