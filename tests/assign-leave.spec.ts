import { test, expect } from '@playwright/test';
import assignData from '../test-data/assign-leave.json';

const LOGIN_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';
const ASSIGN_LEAVE_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/leave/assignLeave';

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

// TC_Leave_01: Assign Leave thanh cong
for (const item of assignData.validAssign) {
  test(`TC_Leave_01 - Assign Leave thanh cong - ${item.description}`, async ({ page }) => {
    await login(page);
    await page.goto(ASSIGN_LEAVE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByRole('heading', { name: 'Assign Leave' })).toBeVisible({ timeout: 30000 });

    // Nhap ten nhan vien
    const employeeInput = page.getByPlaceholder('Type for hints...');
    await employeeInput.fill(item.employeeName);

    // Chon nhan vien tu autocomplete
    const autocompleteOption = page.getByRole('option').first();
    await expect(autocompleteOption).toBeVisible({ timeout: 10000 });
    await autocompleteOption.click();

    // Chon loai nghi phep
    await selectDropdown(page, 0, item.leaveType);

    // Nhap ngay bat dau
    const dateInputs = page.locator('input.oxd-input--active');
    await dateInputs.nth(1).fill(item.fromDate);

    // Nhap ngay ket thuc
    await dateInputs.nth(2).fill(item.toDate);
    await page.keyboard.press('Escape'); // Dong calendar popup

    // Nhap ghi chu
    if (item.comment) {
      await page.locator('textarea').fill(item.comment);
    }

    // Nhan nut Assign
    await page.getByRole('button', { name: 'Assign' }).click();

    // Kiem tra ket qua - co the hien thong bao thanh cong hoac xac nhan
    // Demo site co the hien confirm dialog hoac toast message
    const successOrConfirm = page.getByText(/Successfully/i)
      .or(page.getByRole('button', { name: 'Ok' }));
    await expect(successOrConfirm).toBeVisible({ timeout: 15000 });
  });
}

// TC_Leave_01: Assign Leave that bai
for (const item of assignData.invalidAssign) {
  test(`TC_Leave_01 - Assign Leave that bai - ${item.description}`, async ({ page }) => {
    await login(page);
    await page.goto(ASSIGN_LEAVE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByRole('heading', { name: 'Assign Leave' })).toBeVisible({ timeout: 30000 });

    // Nhap ten nhan vien (neu co)
    if (item.employeeName) {
      const employeeInput = page.getByPlaceholder('Type for hints...');
      await employeeInput.fill(item.employeeName);
      const autocompleteOption = page.getByRole('option').first();
      await expect(autocompleteOption).toBeVisible({ timeout: 10000 });
      await autocompleteOption.click();
    }

    // Chon loai nghi phep
    if (item.leaveType) {
      await selectDropdown(page, 0, item.leaveType);
    }

    // Nhap ngay (neu co)
    if (item.fromDate) {
      const dateInputs = page.locator('input.oxd-input--active');
      await dateInputs.nth(1).fill(item.fromDate);
      await dateInputs.nth(2).fill(item.toDate);
      await page.keyboard.press('Escape');
    }

    // Nhan nut Assign
    await page.getByRole('button', { name: 'Assign' }).click();

    // Kiem tra thong bao loi
    await expect(page.getByText(item.expectedError!)).toBeVisible({ timeout: 15000 });
  });
}
