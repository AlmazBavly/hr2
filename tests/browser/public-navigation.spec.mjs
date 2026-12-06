import { expect, test } from '@playwright/test';

test('public links jump to sections and protected dashboards redirect to the right sign-in', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header');
  await header.getByRole('link', { name: 'Как работает', exact: true }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.locator('#how-it-works')).toBeVisible();
  await header.getByRole('link', { name: 'Преимущества', exact: true }).click();
  await expect(page).toHaveURL(/#features$/);
  await expect(page.locator('#features')).toBeVisible();
  await page.getByRole('link', { name: 'Войти как кандидат', exact: true }).click();
  await expect(page).toHaveURL('/auth/candidate/login');

  await page.goto('/');
  await page.getByRole('link', { name: 'Начать подбор сотрудников', exact: false }).click();
  await expect(page).toHaveURL('/auth/employer/login');
});

test('mobile navigation closes after selection and registration rejects unequal passwords', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Открыть меню', exact: true });
  await toggle.click();
  await expect(page.getByRole('button', { name: 'Закрыть меню', exact: true })).toHaveAttribute('aria-expanded', 'true');
  await page.locator('header').getByRole('link', { name: 'Преимущества', exact: true }).click();
  await expect(page).toHaveURL(/#features$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await page.goto('/auth/candidate/register');
  await page.locator('input[name="fullName"]').fill('Тестовый кандидат');
  await page.locator('input[name="email"]').fill('candidate@example.com');
  await page.locator('input[name="password"]').fill('TestPassword42');
  await page.locator('input[name="confirmPassword"]').fill('DifferentPassword42');
  await page.getByRole('button', { name: 'Зарегистрироваться', exact: true }).click();
  await expect(page.getByText('Пароли не совпадают', { exact: true })).toBeVisible();
  await expect(page).toHaveURL('/auth/candidate/register');
});

test('switches sign-in roles and keeps an API rejection next to the form', async ({ page }) => {
  await page.route('**/api/auth/login', async (route) => {
    const headers = {
      'access-control-allow-origin': 'http://localhost:3000',
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    };
    if (route.request().method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers });
      return;
    }
    await route.fulfill({ status: 401, headers, json: { message: 'Неверный email или пароль' } });
  });

  await page.goto('/auth/candidate/login');
  await page.getByRole('navigation', { name: 'Роль для входа' })
    .getByRole('link', { name: 'Работодатель', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Вход для работодателя' })).toBeVisible();
  await page.getByLabel('Email', { exact: true }).fill('employer@example.com');
  await page.getByLabel('Пароль', { exact: true }).fill('WrongPassword42');
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  await expect(page.locator('form').getByRole('alert')).toHaveText('Неверный email или пароль');
  await expect(page).toHaveURL('/auth/employer/login');
});
