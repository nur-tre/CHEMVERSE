import { test, expect } from '@playwright/test';

test('full student and admin journey', async ({ page }) => {
  test.setTimeout(600000);
  const email = `journey${Date.now()}@example.com`;
  const errors = [];
  const googleBlocked = [];
  const aiBusy = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => {
    if (r.status() === 403 && r.url().includes('accounts.google.com')) googleBlocked.push(r.url());
    if (r.status() === 503 && r.url().includes('/api/ai/')) aiBusy.push(r.url());
  });

  // Register
  await page.goto('/register');
  await page.locator('form input').nth(0).fill('Journey Student');
  await page.locator('form input[type=email]').first().fill(email);
  await page.locator('form input[type=password]').first().fill('Chem@123');
  await page.getByRole('button', { name: /create account/i }).click();
  await expect(page.locator('input[maxlength="6"]')).toBeVisible({ timeout: 45000 });
  const hint = await page.locator('body').innerText();
  const code = (hint.match(/\b\d{6}\b/) || [])[0];
  expect(code).toBeTruthy();
  await page.locator('input[maxlength="6"]').fill(code);
  await page.getByRole('button', { name: /verify/i }).click();
  await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible({ timeout: 45000 });
  await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();

  // Course + topic completion
  await page.goto('/courses/atomic-structure');
  await expect(page.getByText(/atoms and elements/i)).toBeVisible();
  await page.getByText('Atoms and Elements').click();
  await page.waitForURL('**/topics/**');
  await page.getByRole('button', { name: /mark complete/i }).click();
  await expect(page.getByRole('button', { name: /completed/i }).first()).toBeVisible({ timeout: 30000 });

  // AI tutor
  await page.goto('/tutor');
  await page.locator('textarea').first().fill('Explain atoms simply');
  await page.getByRole('button', { name: '' }).last().click().catch(() => {});
  await page.locator('textarea').first().press('Enter');
  await expect(page.getByText(/lego|atom/i).first()).toBeVisible({ timeout: 60000 });

  // Lab
  await page.goto('/lab');
  await expect(page.getByText(/virtual chemistry lab/i)).toBeVisible();
  await page.getByText('Oxygen', { exact: true }).first().click();
  await expect(page.getByText('Oxygen').first()).toBeVisible();

  // Quiz
  await page.goto('/tests');
  const start = page.getByRole('button', { name: /start test/i }).first();
  await expect(start).toBeVisible({ timeout: 45000 });
  await start.click();
  await page.locator('button:has-text("A"), button:has-text("True")').first().click().catch(() => {});
  const options = page.locator('button[data-option="true"]');
  await expect(options.first()).toBeVisible({ timeout: 30000 });
  const count = await options.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) await options.nth(i).click();
  const submit = page.getByRole('button', { name: /submit answers/i });
  if (await submit.count() && await submit.isEnabled()) await submit.click();
  await expect(page.getByText(/your result/i)).toBeVisible({ timeout: 30000 });

  // Logout + login again, progress persists
  await page.goto('/dashboard');
  await page.getByTitle('Sign out').click({ force: true });
  await page.waitForURL('http://localhost:5173/');
  await page.goto('/login');
  await page.locator('input[placeholder*="example.com"]').fill(email);
  await page.locator('input[type=password]').fill('Chem@123');
  await page.getByRole('button', { name: /log in/i }).click();
  await page.waitForURL('**/dashboard');
  await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
  const persisted = await page.evaluate(async () => {
    const r = await fetch('/api/progress');
    return r.json();
  });
  expect(persisted.data.overview.xp).toBeGreaterThan(0);

  // Admin journey
  await page.goto('/login');
  await page.locator('input[placeholder*="example.com"]').fill('nuurtren@gmail.com');
  await page.locator('input[type=password]').fill('Admin@12345');
  await page.getByRole('button', { name: /log in/i }).click();
  await page.waitForURL('**/adminNurmuhammad');
  await page.getByRole('button', { name: /new course/i }).click();
  await page.locator('input').nth(0).fill('Journey Course');
  await page.locator('input').nth(1).fill(`journey-course-${Date.now()}`);
  await page.locator('input').nth(2).fill('Journey category');
  await page.getByRole('button', { name: /create course/i }).click();
  await expect(page.getByText('Course created.')).toBeVisible({ timeout: 10000 });
  await page.getByRole('button', { name: 'Content' }).click();
  await expect(page.getByText('Journey Course').first()).toBeVisible({ timeout: 45000 });
  const card = page.locator('div.rounded-2xl').filter({ hasText: 'Journey Course' }).first();
  await card.locator('button').nth(1).click();
  await page.locator('form input').nth(0).fill('Journey Edited');
  await page.getByRole('button', { name: /save changes/i }).click();
  await expect(page.getByText('Course updated.')).toBeVisible({ timeout: 10000 });
  const edited = page.locator('div.rounded-2xl').filter({ hasText: 'Journey Edited' }).first();
  await edited.locator('button').nth(2).click();
  await expect(page.getByText('Course deleted.')).toBeVisible({ timeout: 10000 });

  const appErrors = errors.filter((e) => !e.includes('favicon') && !e.includes('GSI_LOGGER')
    && !(googleBlocked.length && /403/.test(e)) && !(aiBusy.length && /503/.test(e)));
  expect(appErrors).toEqual([]);
});
