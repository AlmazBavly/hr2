import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test.skip(!process.env.TEST_DATABASE_URL, 'Requires an isolated PostgreSQL test database');

const api = 'http://localhost:4000/api';

test('both roles complete the assessment and invitation through the interface', async ({ browser, request }) => {
  test.setTimeout(90_000);
  const id = randomUUID();
  const skill = `React ${id}`;
  const password = 'TalentMatchTest42';
  const candidateEmail = `candidate-${id}@example.com`;
  const employerEmail = `employer-${id}@example.com`;
  const accounts = [];

  async function call(path, { method = 'GET', token, data } = {}) {
    const response = await request.fetch(`${api}${path}`, {
      method, data, headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    const body = await response.json();
    expect(response.ok(), JSON.stringify(body)).toBe(true);
    expect(body.success, JSON.stringify(body)).toBe(true);
    return body.data;
  }

  async function login(page, role, email) {
    await page.goto(`/auth/${role}/login`);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Пароль', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Войти', exact: true }).click();
    await expect(page).toHaveURL(`/${role}/dashboard`);
  }

  async function submit(page, path, button) {
    const response = page.waitForResponse((item) =>
      item.url() === `${api}${path}` && item.request().method() === 'POST');
    await page.getByRole('button', { name: button, exact: true }).click();
    const result = await response;
    const body = await result.json();
    expect(result.ok(), JSON.stringify(body)).toBe(true);
    expect(body.success, JSON.stringify(body)).toBe(true);
    return body.data;
  }

  async function register(page, role, fields) {
    await page.goto(`/auth/${role}/register`);
    for (const [name, value] of Object.entries({ ...fields, password, confirmPassword: password })) {
      await page.locator(`input[name="${name}"]`).fill(value);
    }
    const account = await submit(page, `/auth/${role}/register`, 'Зарегистрироваться');
    accounts.push(account.token);
    await expect(page).toHaveURL(`/${role}/dashboard`);
    return account;
  }

  try {
    const candidatePage = await browser.newPage();
    const employerPage = await browser.newPage();
    try {
      await register(candidatePage, 'candidate', { email: candidateEmail, fullName: 'Тестовый кандидат' });
      const employer = await register(employerPage, 'employer', {
        email: employerEmail, companyName: 'Тестовая компания', contactName: 'Менеджер',
      });

      await login(candidatePage, 'candidate', candidateEmail);
      await login(employerPage, 'employer', employerEmail);

      await candidatePage.goto('/candidate/resumes/new');
      await candidatePage.getByRole('button', { name: 'Создать резюме', exact: true }).click();
      await expect(candidatePage.getByText('Минимум 5 символов', { exact: true })).toBeVisible();
      await expect(candidatePage).toHaveURL('/candidate/resumes/new');
      await candidatePage.getByLabel('Название резюме', { exact: true }).fill('Frontend Developer');
      await candidatePage.getByLabel('Краткое описание', { exact: true })
        .fill('Разработка пользовательских интерфейсов и автоматизация тестирования для веб-проектов.');
      await candidatePage.getByLabel('Должность', { exact: true }).fill('Developer');
      await candidatePage.getByLabel('Компания', { exact: true }).fill('Test Company');
      await candidatePage.getByLabel('Местоположение', { exact: true }).fill('Remote');
      await candidatePage.getByLabel('Дата начала', { exact: true }).fill('2020-01');
      await candidatePage.getByLabel('Я сейчас работаю здесь', { exact: true }).check();
      await candidatePage.getByLabel('Описание должностных обязанностей', { exact: true })
        .fill('Разработка и сопровождение React-приложений.');
      await candidatePage.getByLabel('Название навыка', { exact: true }).fill(skill);
      await candidatePage.getByRole('combobox', { name: 'Уровень', exact: true }).click();
      await candidatePage.getByRole('option', { name: 'Продвинутый', exact: true }).click();
      const resume = await submit(candidatePage, '/resumes', 'Создать резюме');
      await expect(candidatePage).toHaveURL('/candidate/resumes');

      await employerPage.goto('/employer/vacancies/new');
      await employerPage.getByRole('button', { name: 'Создать вакансию', exact: true }).click();
      await expect(employerPage.getByText('Минимум 5 символов', { exact: true })).toBeVisible();
      await expect(employerPage).toHaveURL('/employer/vacancies/new');
      await employerPage.getByLabel('Название вакансии', { exact: true }).fill('Frontend Developer vacancy');
      await employerPage.getByLabel('Описание вакансии', { exact: true })
        .fill('Вакансия разработчика интерфейсов в тестовом проекте. Задачи включают поддержку React-приложений.');
      await employerPage.getByLabel('Местоположение', { exact: true }).fill('Remote');
      await employerPage.getByLabel('Название', { exact: true }).fill(skill);
      await employerPage.getByRole('button', { name: 'Заполнить из требований', exact: true }).click();
      const vacancy = await submit(employerPage, '/vacancies', 'Создать вакансию');
      await expect(employerPage).toHaveURL('/employer/vacancies');

      const matches = await call('/matching/employer/matches', { token: employer.token });
      const match = matches.find((item) => item.resumeId === resume.id && item.vacancyId === vacancy.id);
      expect(match).toBeDefined();
      await employerPage.goto(`/employer/matches/${match.id}`);
      await employerPage.getByRole('button', { name: 'Выразить интерес', exact: true }).click();
      await employerPage.getByRole('button', { name: 'Отправить вопросы кандидату', exact: true }).click();
      await expect(employerPage.getByRole('button', { name: 'Отозвать вопросы', exact: true })).toBeVisible();

      await candidatePage.getByRole('link', { name: 'Главная', exact: true }).click();
      await expect(candidatePage).toHaveURL('/candidate/dashboard');
      await candidatePage.getByRole('button', { name: 'Заполнить', exact: true }).click();
      const answer = candidatePage.getByRole('checkbox', { name: skill });
      await answer.focus();
      await answer.press('Space');
      await expect(answer).toBeChecked();
      await candidatePage.getByRole('button', { name: 'Отправить самооценку', exact: true }).click();
      await expect(candidatePage).toHaveURL('/candidate/dashboard');

      await employerPage.reload();
      await employerPage.getByRole('button', { name: 'Отправить приглашение', exact: true }).click();
      await expect(employerPage.getByRole('button', { name: 'Отозвать приглашение', exact: true })).toBeVisible();

      await candidatePage.setViewportSize({ width: 390, height: 844 });
      await candidatePage.getByRole('button', { name: 'Открыть меню', exact: true }).click();
      await candidatePage.getByRole('dialog').getByRole('link', { name: 'Приглашения', exact: true }).click();
      await expect(candidatePage).toHaveURL('/candidate/invitations');
      const invitationLink = candidatePage.getByRole('link', { name: 'Подробнее', exact: true });
      await expect(invitationLink).toHaveCount(1);
      await invitationLink.click();
      await expect(candidatePage).toHaveURL(/\/candidate\/invitations\/[^/]+$/);
      await candidatePage.getByRole('button', { name: 'Принять приглашение', exact: true }).click();
      await expect(candidatePage.getByText('Принято', { exact: true })).toBeVisible();
      await candidatePage.reload();
      await expect(candidatePage.getByText('Принято', { exact: true })).toBeVisible();
    } finally {
      await Promise.all([candidatePage.close(), employerPage.close()]);
    }
  } finally {
    for (const token of accounts) {
      await request.delete(`${api}/users/me`, { headers: { Authorization: `Bearer ${token}` } });
    }
  }
});
