import { test, expect } from '@playwright/test';

test('landing page shows the hero and 3D lab link', async ({ page }) => {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/');
  await expect(page.getByText(/another universe/i).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /open 3d lab/i })).toBeVisible();
  expect(errors.filter((e) => !e.includes('favicon'))).toEqual([]);
});

test('registration page works', async ({ page }) => {
  await page.goto('/register');
  await expect(page.getByText(/create your account/i)).toBeVisible();
});

test('mobile layout has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
