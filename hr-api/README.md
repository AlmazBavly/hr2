# TalentMatch API

Backend для платформы TalentMatch на основе NestJS.

## Технологии

- NestJS - основной фреймворк
- PostgreSQL - база данных
- Prisma ORM - объектно-реляционный маппер
- JWT - аутентификация
- Jest - тестирование

## Структура проекта

```
src/
├── auth/              # Модуль аутентификации
├── candidates/        # Модуль для кандидатов
├── employers/         # Модуль для работодателей
├── resumes/           # Модуль для резюме
├── vacancies/         # Модуль для вакансий
├── matching/          # Модуль для сопоставления кандидатов и вакансий
├── users/             # Общий модуль пользователей
├── common/            # Общие утилиты, декораторы, интерфейсы
├── config/            # Конфигурация приложения
└── prisma/            # Схема базы данных и миграции
```

## Установка

```bash
$ npm install
```

## Настройка переменных окружения

Создайте файл `.env` на основе `.env.example`:

```
DATABASE_URL="postgresql://username:password@localhost:5432/talentmatch?schema=public"
JWT_SECRET="super_secret_key"
JWT_EXPIRATION="1d"
PORT=4000
```

## Запуск миграций

```bash
$ npx prisma migrate dev
```

## Запуск приложения

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Тесты

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## API Эндпоинты

### Аутентификация

- POST `/auth/register` - Регистрация пользователя
- POST `/auth/login` - Авторизация
- POST `/auth/refresh-token` - Обновление токена

### Профили

- GET `/users/me` - Получить текущего пользователя
- PUT `/users/me` - Обновить профиль

### Кандидаты

- GET `/candidates/profile` - Получить профиль кандидата
- PUT `/candidates/profile` - Обновить профиль кандидата
- GET `/candidates/matches` - Получить подходящие вакансии
- POST `/candidates/matches/:id/interest` - Выразить интерес к вакансии

### Работодатели

- GET `/employers/profile` - Получить профиль работодателя
- PUT `/employers/profile` - Обновить профиль работодателя
- GET `/employers/matches` - Получить подходящих кандидатов
- POST `/employers/matches/:id/invite` - Пригласить кандидата

### Резюме

- GET `/resumes` - Получить все резюме кандидата
- GET `/resumes/:id` - Получить резюме по ID
- POST `/resumes` - Создать новое резюме
- PUT `/resumes/:id` - Обновить резюме
- DELETE `/resumes/:id` - Удалить резюме

### Вакансии

- GET `/vacancies` - Получить все вакансии работодателя
- GET `/vacancies/:id` - Получить вакансию по ID
- POST `/vacancies` - Создать новую вакансию
- PUT `/vacancies/:id` - Обновить вакансию
- DELETE `/vacancies/:id` - Удалить вакансию

### Сопоставление

- GET `/matching/:resumeId/:vacancyId` - Получить детальную информацию о сопоставлении

## Алгоритм сопоставления

Алгоритм сопоставления работает следующим образом:

1. Для каждого требования вакансии ищется соответствующий навык в резюме
2. Каждое соответствие оценивается по шкале 1-4:
   - 1: Не соответствует требованиям
   - 2: Частично соответствует
   - 3: Соответствует требованиям
   - 4: Превосходит требования
3. Рассчитывается взвешенный средний балл с учетом важности требований
4. Для отображения и оповещения используются только совпадения с оценкой 3 балла и выше
