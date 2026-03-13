import { test, expect } from '@playwright/test';
import candidateData from '../test-data/candidate.json';

const LOGIN_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login';
const ADD_CANDIDATE_URL = 'https://opensource-demo.orangehrmlive.com/web/index.php/recruitment/addCandidate';

// Helper: dang nhap truoc khi test
async function login(page: any) {
  await page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await expect(page.getByPlaceholder('Username')).toBeVisible({ timeout: 30000 });
  await page.getByPlaceholder('Username').fill('Admin');
  await page.getByPlaceholder('Password').fill('admin123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL(/.*dashboard.*/, { timeout: 30000 });
}

// Them ung vien thanh cong
for (const item of candidateData.validCandidates) {
  test(`Them ung vien thanh cong - ${item.description}`, async ({ page }) => {
    const timestamp = Date.now().toString().slice(-6);
    await login(page);
    await page.goto(ADD_CANDIDATE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByRole('heading', { name: 'Add Candidate' })).toBeVisible({ timeout: 30000 });

    // Nhap First Name
    await page.getByPlaceholder('First Name').fill(`${item.firstName}${timestamp}`);

    // Nhap Middle Name (neu co)
    if (item.middleName) {
      await page.getByPlaceholder('Middle Name').fill(item.middleName);
    }

    // Nhap Last Name
    await page.getByPlaceholder('Last Name').fill(`${item.lastName}${timestamp}`);

    // Nhap Email
    await page.locator('form').getByPlaceholder('Type here').first().fill(`test${timestamp}@example.com`);

    // Nhap Contact Number (neu co)
    if (item.contactNumber) {
      await page.locator('form').getByPlaceholder('Type here').nth(1).fill(item.contactNumber);
    }

    // Nhap Keywords (neu co)
    if (item.keywords) {
      await page.getByPlaceholder('Enter comma seperated words...').fill(item.keywords);
    }

    // Nhap Notes (neu co)
    if (item.notes) {
      await page.locator('textarea').fill(item.notes);
    }

    // Nhan nut Save
    await page.getByRole('button', { name: 'Save' }).click();

    // Kiem tra thanh cong
    await expect(page.getByText('Successfully Saved')).toBeVisible({ timeout: 15000 });
  });
}

// Them ung vien that bai
for (const item of candidateData.invalidCandidates) {
  test(`Them ung vien that bai - ${item.description}`, async ({ page }) => {
    await login(page);
    await page.goto(ADD_CANDIDATE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(page.getByRole('heading', { name: 'Add Candidate' })).toBeVisible({ timeout: 30000 });

    // Nhap First Name (neu co)
    if (item.firstName) {
      await page.getByPlaceholder('First Name').fill(item.firstName);
    }

    // Nhap Last Name (neu co)
    if (item.lastName) {
      await page.getByPlaceholder('Last Name').fill(item.lastName);
    }

    // Nhap Email (neu co)
    if (item.email) {
      await page.locator('form').getByPlaceholder('Type here').first().fill(item.email);
    }

    // Nhan nut Save
    await page.getByRole('button', { name: 'Save' }).click();

    // Kiem tra thong bao loi
    await expect(page.getByText(item.expectedError!)).toBeVisible({ timeout: 15000 });
  });
}
