import { test, expect } from '@playwright/test';
import searchData from '../test-data/search.json';

const LOGIN_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';
const SEARCH_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList';

// Helper: dang nhap truoc khi test
async function login(page: any) {
  await page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await expect(page.getByPlaceholder('Username')).toBeVisible({ timeout: 30000 });
  await page.getByPlaceholder('Username').fill('Admin');
  await page.getByPlaceholder('Password').fill('admin123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL(/.*dashboard.*/, { timeout: 30000 });
}

// Search co ket qua
for (const item of searchData.validSearch) {
  test(`Search thanh cong - ${item.description}`, async ({ page }) => {
    await login(page);
    await page.goto(SEARCH_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByPlaceholder('Type for hints...')).toBeVisible({ timeout: 30000 });

    // Nhap ten nhan vien
    await page.getByPlaceholder('Type for hints...').first().fill(item.employeeName);

    // Nhan nut Search
    await page.getByRole('button', { name: 'Search' }).click();

    // Cho ket qua tra ve
    await page.waitForTimeout(3000);

    // Kiem tra co ket qua hien thi
    await expect(page.getByRole('row').nth(1)).toBeVisible({ timeout: 10000 });
  });
}

// Search khong co ket qua
for (const item of searchData.invalidSearch) {
  test(`Search khong co ket qua - ${item.description}`, async ({ page }) => {
    await login(page);
    await page.goto(SEARCH_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByPlaceholder('Type for hints...')).toBeVisible({ timeout: 30000 });

    // Nhap ten khong hop le
    await page.getByPlaceholder('Type for hints...').first().fill(item.employeeName);

    // Nhan nut Search
    await page.getByRole('button', { name: 'Search' }).click();

    // Cho ket qua tra ve
    await page.waitForTimeout(3000);

    // Kiem tra thong bao khong co ket qua
    await expect(page.getByText(item.expectedMessage)).toBeVisible({ timeout: 10000 });
  });
}
