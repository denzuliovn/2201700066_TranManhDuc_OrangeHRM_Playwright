import { test, expect } from '@playwright/test';
import applyData from '../test-data/apply-leave.json';

const LOGIN_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';
const APPLY_LEAVE_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/leave/applyLeave';

// Helper: dang nhap truoc khi test
async function login(page: any) {
  await page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await expect(page.getByPlaceholder('Username')).toBeVisible({ timeout: 30000 });
  await page.getByPlaceholder('Username').fill('Admin');
  await page.getByPlaceholder('Password').fill('admin123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL(/.*dashboard.*/, { timeout: 30000 });
}

// Helper: chon gia tri tu dropdown oxd-select
async function selectDropdown(page: any, index: number, optionText: string) {
  const dropdowns = page.locator('.oxd-select-text');
  await dropdowns.nth(index).click();
  await page.getByRole('option', { name: optionText }).click();
}

// TC_Leave_02: Apply Leave thanh cong
for (const item of applyData.validApply) {
  test(`TC_Leave_02 - Apply Leave thanh cong - ${item.description}`, async ({ page }) => {
    await login(page);
    await page.goto(APPLY_LEAVE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByRole('heading', { name: 'Apply Leave' })).toBeVisible({ timeout: 30000 });

    // Chon loai nghi phep
    await selectDropdown(page, 0, item.leaveType);

    // Nhap ngay bat dau
    const dateInputs = page.locator('input.oxd-input--active');
    await dateInputs.nth(0).fill(item.fromDate);

    // Nhap ngay ket thuc
    await dateInputs.nth(1).fill(item.toDate);
    await page.keyboard.press('Escape'); // Dong calendar popup

    // Nhap ghi chu
    if (item.comment) {
      await page.locator('textarea').fill(item.comment);
    }

    // Nhan nut Apply
    await page.getByRole('button', { name: 'Apply' }).click();

    // Kiem tra ket qua thanh cong
    await expect(page.getByText(/Successfully/i)).toBeVisible({ timeout: 15000 });
  });
}

// TC_Leave_02: Apply Leave that bai
for (const item of applyData.invalidApply) {
  test(`TC_Leave_02 - Apply Leave that bai - ${item.description}`, async ({ page }) => {
    await login(page);
    await page.goto(APPLY_LEAVE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByRole('heading', { name: 'Apply Leave' })).toBeVisible({ timeout: 30000 });

    // Chon loai nghi phep (neu co)
    if (item.leaveType) {
      await selectDropdown(page, 0, item.leaveType);
    }

    // Nhap ngay (neu co)
    if (item.fromDate) {
      const dateInputs = page.locator('input.oxd-input--active');
      await dateInputs.nth(0).fill(item.fromDate);
      await dateInputs.nth(1).fill(item.toDate);
      await page.keyboard.press('Escape');
    }

    // Nhan nut Apply
    await page.getByRole('button', { name: 'Apply' }).click();

    // Kiem tra thong bao loi
    await expect(page.getByText(item.expectedError!)).toBeVisible({ timeout: 15000 });
  });
}
