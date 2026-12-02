# Карта репозитория TalentMatch

Начните с нужного экрана или команды запуска, затем проследите запрос через клиент API, контроллер и сервис. Версии пакетов смотрите в манифестах и lockfile. Границы системы описаны в [ARCHITECT.md](../ARCHITECT.md).

## Точки входа

| Область | Источник |
|---|---|
| Публичные страницы | [Главная](../hr-app/src/app/page.tsx), [демо-вход](../hr-app/src/app/demo/actions.ts), [регистрация и вход](../hr-app/src/app/auth) |
| Кабинет кандидата | [Маршруты](../hr-app/src/app/candidate) — дашборд, профиль, настройки, резюме, совпадения, избранное, просмотры, приглашения и самооценка |
| Кабинет работодателя | [Маршруты](../hr-app/src/app/employer) — дашборд, профиль, настройки, вакансии, совпадения, пул кандидатов и аналитика. Детали кандидата из пула ведут к совпадению |
| Клиентские сессии и запросы | [DashboardLayout](../hr-app/src/components/dashboard/layout.tsx), [клиент API](../hr-app/src/lib/api-client.ts), [хранилище сессии](../hr-app/src/store/auth.ts) |
| Вход в API | [main.ts](../hr-api/src/main.ts) задаёт префикс /api, валидацию и /api/docs. [AppModule](../hr-api/src/app.module.ts) подключает модули |
| База | [Схема Prisma](../hr-api/prisma/schema.prisma), [миграции](../hr-api/prisma/migrations), [PrismaService](../hr-api/src/prisma/prisma.service.ts) |
| Запуск и упаковка | [Команды](../package.json), [Docker Compose](../compose.yaml), [локальный запуск](../scripts/preview-local.mjs), [демо-данные](../scripts/seed-local-demo.mjs), [экспорт](../scripts/export-source.sh), [CI](../.github/workflows/verify.yml) |

## От экрана до проверки

| Сценарий | Экран → сервер | Проверка |
|---|---|---|
| Регистрация, вход, профиль | [Страницы Auth](../hr-app/src/app/auth) → [Auth](../hr-api/src/auth). [Профиль кандидата](../hr-app/src/app/candidate/profile) и [профиль работодателя](../hr-app/src/app/employer/profile) → [Users](../hr-api/src/users). Роль для защищённых запросов читается из БД в [JWT-стратегии](../hr-api/src/auth/strategies/jwt.strategy.ts) | Вход, анонимный доступ, обе роли и доступ к чужим записям предусмотрены в [API E2E](../hr-api/test/hiring.e2e-spec.ts). Вход также покрыт [Playwright](../tests/browser/public-navigation.spec.mjs) |
| Создать или сохранить резюме | [Создание](../hr-app/src/app/candidate/resumes/new/page.tsx) и [редактирование](../hr-app/src/app/candidate/resumes/%5Bid%5D/page.tsx) → POST /api/resumes и PUT /api/resumes/:id → [контроллер, DTO и сервис](../hr-api/src/resumes). Сервис сверяет владельца при редактировании, сохраняет запись и инициирует подбор для активного резюме | Создание и повторное чтение предусмотрены в [API E2E](../hr-api/test/hiring.e2e-spec.ts). Сообщённая ошибка сохранения ещё не воспроизведена на полностью запущенном приложении |
| Создать или изменить вакансию | [Вакансии](../hr-app/src/app/employer/vacancies) → POST /api/vacancies и PUT /api/vacancies/:id → [Vacancies](../hr-api/src/vacancies). Здесь хранятся требования и опциональный шаблон вопросов | Публикация предусмотрена в [API E2E](../hr-api/test/hiring.e2e-spec.ts) и [Playwright](../tests/browser/hiring.spec.mjs) |
| Совпадения, интерес, избранное и просмотры | [Совпадения кандидата](../hr-app/src/app/candidate/matches), [совпадения работодателя](../hr-app/src/app/employer/matches), [избранное](../hr-app/src/app/candidate/favorites) и [просмотры](../hr-app/src/app/candidate/views) → [Matching](../hr-api/src/matching). Просмотр записывается при открытии работодателем доступного совпадения | [Модульные тесты подбора](../hr-api/src/matching/matching.service.spec.ts) проверяют пересчёт, сохранение связей и фильтрацию неактивных записей. Избранное и просмотры предусмотрены в [демо-скрипте](../scripts/seed-local-demo.mjs) |
| Отправить и пройти самооценку | [Детали совпадения работодателя](../hr-app/src/app/employer/matches/%5Bid%5D/page.tsx) и [ответы кандидата](../hr-app/src/app/candidate/self-assessment) → /api/matching/self-assessment → [SelfAssessmentService](../hr-api/src/matching/self-assessment.service.ts) | Приватность черновика и атомарность сохранения ответов проверяются [модульными тестами](../hr-api/src/matching/self-assessment.service.spec.ts). Сквозной путь предусмотрен в [API E2E](../hr-api/test/hiring.e2e-spec.ts) |
| Пригласить и ответить | [Приглашения](../hr-app/src/app/candidate/invitations) и [совпадение](../hr-app/src/app/employer/matches/%5Bid%5D/page.tsx) → POST /api/matching/invitations и PUT /api/matching/invitations/:id/status → [Matching](../hr-api/src/matching) | В [API E2E](../hr-api/test/hiring.e2e-spec.ts) есть принятие, отказ, путь без самооценки и чтение после перезапуска Nest. В [Playwright](../tests/browser/hiring.spec.mjs) есть принятие и обновление страницы |
| Показатели вакансий | [Аналитика](../hr-app/src/app/employer/analytics/page.tsx) агрегирует GET /api/vacancies и GET /api/matching/employer/matches. Счётчики относятся к совпадениям, возвращённым API | [Демо-скрипт](../scripts/seed-local-demo.mjs) подготавливает разные состояния. Отображение итогов на живой базе пока не подтверждено |

## Статус проверок

Последняя проверка чистого экспорта прошла установку, обе сборки, линтеры и 8 модульных тестов. Playwright обнаружил 4 сценария. Фактический браузерный запуск и API E2E с PostgreSQL остались открыты из-за ограничений окружения. Результаты запусков ведутся в [AGENTS.md](../AGENTS.md).

При изменении точки входа, границы доступа или пути данных обновите строку карты. Если меняется связь между контейнерами или порядок основного сценария, обновите [модель DSL](architecture/workspace.dsl).
