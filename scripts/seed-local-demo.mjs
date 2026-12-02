import { readFile } from 'node:fs/promises';

const api = 'http://127.0.0.1:4000/api';
const configPath = new URL('../.env.talentmatch-local.json', import.meta.url);

const resumes = [
  ['Frontend-разработчик', 'React'],
  ['Backend-разработчик', 'NestJS'],
  ['Аналитик данных', 'SQL'],
  ['Инженер по тестированию', 'Playwright'],
];

const vacancies = [
  ['Frontend-разработчик для личного кабинета', 0, 'accepted', true],
  ['Backend-разработчик для платформы найма', 1, 'rejected', false],
  ['Аналитик продукта', 2, 'pending', false],
  ['Инженер по автоматизации тестирования', 3, 'awaiting-assessment', true],
  ['Frontend-разработчик дизайн-системы', 0, 'completed-assessment', true],
  ['Аналитик отчётности', 2, 'favorite', false],
  ['Инженер по инфраструктуре', null, 'no-match', false],
];

async function request(path, { method = 'GET', token, data } = {}) {
  const response = await fetch(api + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(data ? { 'Content-Type': 'application/json' } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(10_000),
  });
  const result = await response.json();
  return { status: response.status, ok: response.ok && result.success === true, result };
}

async function call(path, options) {
  const { ok, status, result } = await request(path, options);
  if (!ok) {
    const message = Array.isArray(result.message) ? result.message.join(', ') : result.message;
    throw new Error(`${options?.method ?? 'GET'} ${path}: ${status} ${message ?? ''}`);
  }
  return result.data;
}

async function signIn(role, profile, config) {
  const credentials = { email: `${role}-${config.accountId}@example.com`, password: config.password };
  const existing = await request('/auth/login', { method: 'POST', data: credentials });
  if (existing.ok) {
    if (existing.result.data.user.userType !== role.toUpperCase()) throw new Error('Роль демо-аккаунта не совпадает');
    return existing.result.data.token;
  }
  if (existing.status !== 401) throw new Error(`Вход ${role}: HTTP ${existing.status}`);
  const created = await call(`/auth/${role}/register`, { method: 'POST', data: { ...credentials, ...profile } });
  return created.token;
}

async function seed() {
  const config = JSON.parse(await readFile(configPath, 'utf8'));
  const candidate = await signIn('candidate', { fullName: 'Алексей Ветров' }, config);
  const employer = await signIn('employer', { companyName: 'Студия Северного света', contactName: 'Марина Волкова' }, config);
  const as = (token, method, data) => ({ token, method, data });

  const existingResumes = await call('/resumes', as(candidate));
  const createdResumes = [];
  for (const [label, skill] of resumes) {
    const title = `[Демо] ${label}`;
    const resume = existingResumes.find(item => item.title === title) ?? await call('/resumes', as(candidate, 'POST', {
      title,
      summary: `Специалист по ${skill}. Вёл проекты от постановки задачи до запуска и поддержки продукта в команде.`,
      experiences: [{
        position: label, company: 'Лаборатория Полярис', location: 'Удалённо',
        startDate: '2021-09-01', isCurrent: true,
        description: `Разработка и сопровождение внутренних сервисов с использованием ${skill}.`,
        achievements: ['Подготовил документацию и передал проект команде поддержки.'],
      }],
      educations: [],
      skills: [{ name: skill, level: 3, years: 3 }],
    }));
    createdResumes.push(resume);
  }

  const existingVacancies = await call('/vacancies', as(employer));
  const entries = [];
  for (const [label, index, state, assessment] of vacancies) {
    const title = `[Демо] ${label}`;
    const skill = index === null ? 'Kubernetes' : resumes[index][1];
    const vacancy = existingVacancies.find(item => item.title === title) ?? await call('/vacancies', as(employer, 'POST', {
      title, location: 'Удалённо', employmentType: 'full-time',
      description: `Вымышленная вакансия студии Северного света. Работа над продуктом с использованием ${skill}.`,
      salary: { min: 120000, max: 180000, currency: 'RUB' },
      requirements: [{ category: 'hardSkill', name: skill, importance: 4, minimumLevel: 3, isRequired: true }],
      ...(assessment ? { selfAssessmentItems: [{ category: 'hardSkill', name: skill, normativeScore: 3, order: 1 }] } : {}),
    }));
    entries.push({ vacancy, resume: createdResumes[index], state });
  }

  const originalMatches = await call('/matching/employer/matches', as(employer));
  for (const { vacancy, resume, state } of entries) {
    if (!resume) continue;
    const match = originalMatches.find(item => item.vacancyId === vacancy.id && item.resumeId === resume.id);
    if (!match) throw new Error(`Совпадение не найдено для «${vacancy.title}»`);
    await call(`/matching/match/${match.id}`, as(employer));
    if (state !== 'rejected' && !match.candidateInterested) {
      await call(`/matching/candidate/match/${match.id}/interest`, as(candidate, 'PUT', { interested: true }));
    }

    if (state === 'favorite') {
      await call(`/matching/candidate/match/${match.id}/favorite`, as(candidate, 'PUT', { interested: true }));
      continue;
    }
    if (!match.employerInterested) {
      await call(`/matching/employer/match/${match.id}/interest`, as(employer, 'PUT', { interested: true }));
    }

    if (vacancy.selfAssessmentTemplate || match.vacancy?.selfAssessmentTemplate) {
      let card = match.selfAssessmentCard ?? await call(`/matching/match/${match.id}/create-self-assessment`, as(employer, 'POST'));
      if (card.status === 'DRAFT') {
        card = await call(`/matching/self-assessment/${card.id}/send`, as(employer, 'POST'));
      }
      if (state !== 'awaiting-assessment' && card.status === 'SENT_TO_CANDIDATE') {
        const questions = await call(`/matching/self-assessment/candidate/${card.id}`, as(candidate));
        await call(`/matching/self-assessment/candidate/${card.id}/complete`, as(candidate, 'POST', {
          hasExperience: Object.fromEntries(questions.items.map(({ id }) => [id, true])),
        }));
      }
    }

    if (!['accepted', 'rejected', 'pending'].includes(state)) continue;
    if (match.invitations?.length) continue;
    const invitation = await call('/matching/invitations', as(employer, 'POST', {
      matchId: match.id, message: 'Здравствуйте! Приглашаем вас обсудить задачи команды на собеседовании.',
      interviewFormat: 'VIDEO_CALL',
    }));
    if (state !== 'pending') {
      await call(`/matching/invitations/${invitation.id}/status`, as(candidate, 'PUT', { status: state }));
    }
  }

  const deniedAnonymous = await request('/resumes');
  const deniedRole = await request('/vacancies', as(candidate));
  const deniedEmployer = await request('/resumes', as(employer));
  if (deniedAnonymous.status !== 401 ||
      ![deniedRole, deniedEmployer].every(({ status, ok, result }) =>
        [200, 403].includes(status) && !ok && result.data === undefined)) {
    throw new Error('Проверка доступа не пройдена');
  }

  const [matches, candidateMatches, invitations, favorites, views, assessments] = await Promise.all([
    call('/matching/employer/matches', as(employer)),
    call('/matching/candidate/matches', as(candidate)),
    call('/matching/candidate/invitations', as(candidate)),
    call('/matching/candidate/favorites', as(candidate)),
    call('/matching/candidate/resume-views', as(candidate)),
    call('/matching/self-assessment/candidate', as(candidate)),
  ]);
  console.log(`Демо: заведено или найдено ${createdResumes.length} резюме и ${entries.length} вакансий.`);
  console.table(entries.map(({ vacancy }) => {
    const related = matches.filter(match => match.vacancyId === vacancy.id);
    const sent = related.flatMap(match => match.invitations ?? []);
    return {
      вакансия: vacancy.title,
      совпадения: related.length,
      отклики: related.filter(match => match.candidateInterested).length,
      приглашения: sent.length,
      принято: sent.filter(item => item.status === 'ACCEPTED').length,
    };
  }));
  console.log(`Кандидат: ${candidateMatches.length} совпадений, ${favorites.length} в избранном, ${views.length} просмотров, ${assessments.length} самооценок.`);
  console.log(`Приглашения кандидата: ${invitations.map(({ status }) => status).join(', ') || 'нет'}.`);
  console.log('Вход и проверка доступа прошли. Откройте http://localhost:3000/demo в двух профилях браузера.');
}

seed().catch(error => {
  const detail = error.cause?.code ? ` (${error.cause.code})` : '';
  console.error(`Не удалось заполнить демо: ${error.message}${detail}`);
  process.exitCode = 1;
});
