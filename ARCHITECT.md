# Документация для архитектора приложения

## 📋 Содержание
- [package.json](#packagejson)
- [README.md](#readmemd)
- [Конфигурационные файлы](#конфигурационные-файлы)
- [Структура каталогов](#структура-каталогов)

---

## package.json

### Frontend (hr-app/package.json)

```json
{
  "name": "hr-app",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@hookform/resolvers": "^5.2.2",
    "@prisma/client": "^6.19.0",
    "@radix-ui/react-alert-dialog": "^1.1.15",
    "@radix-ui/react-avatar": "^1.1.11",
    "@radix-ui/react-dialog": "^1.1.15",
    "@radix-ui/react-dropdown-menu": "^2.1.16",
    "@radix-ui/react-label": "^2.1.8",
    "@radix-ui/react-progress": "^1.1.8",
    "@radix-ui/react-radio-group": "^1.3.8",
    "@radix-ui/react-select": "^2.2.6",
    "@radix-ui/react-slot": "^1.2.4",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-tabs": "^1.1.13",
    "@radix-ui/react-toast": "^1.1.5",
    "@radix-ui/react-tooltip": "^1.2.8",
    "@tanstack/react-query": "^5.90.7",
    "axios": "^1.13.2",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.553.0",
    "next": "^16.1.0",
    "next-auth": "^4.24.13",
    "react": "^19.2.3",
    "react-dom": "^19.2.3",
    "react-hook-form": "^7.66.0",
    "server-only": "^0.0.1",
    "tailwind-merge": "^3.4.0",
    "zod": "^4.1.12",
    "zustand": "^5.0.8"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "autoprefixer": "^10.4.20",
    "eslint": "^9",
    "eslint-config-next": "16.0.1",
    "prisma": "^6.19.0",
    "tailwindcss": "^4",
    "tailwindcss-animate": "^1.0.7",
    "tw-animate-css": "^1.4.0",
    "typescript": "^5"
  }
}
```

### Backend (hr-api/package.json)

```json
{
  "name": "talentmatch-api",
  "version": "0.1.0",
  "description": "Backend API for TalentMatch platform",
  "author": "",
  "private": true,
  "license": "UNLICENSED",
  "scripts": {
    "build": "nest build",
    "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
    "start": "nest start",
    "dev": "npx nest start --watch",
    "start:dev": "nest start --watch",
    "start:debug": "nest start --debug --watch",
    "start:prod": "node dist/main",
    "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:cov": "jest --coverage",
    "test:debug": "node --inspect-brk -r tsconfig-paths/register -r ts-node/register node_modules/.bin/jest --runInBand",
    "test:e2e": "jest --config ./test/jest-e2e.json"
  },
  "dependencies": {
    "@nestjs/common": "^10.3.0",
    "@nestjs/config": "^3.1.1",
    "@nestjs/core": "^10.3.0",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.3",
    "@nestjs/platform-express": "^10.3.0",
    "@nestjs/swagger": "^7.2.0",
    "@prisma/client": "^5.7.0",
    "bcrypt": "^5.1.1",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.2.1",
    "@nestjs/schematics": "^10.0.3",
    "@nestjs/testing": "^10.3.0",
    "@types/bcrypt": "^5.0.2",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.11",
    "@types/node": "^20.10.5",
    "@types/passport-jwt": "^3.0.13",
    "@types/passport-local": "^1.0.38",
    "@types/supertest": "^2.0.16",
    "@typescript-eslint/eslint-plugin": "^6.15.0",
    "@typescript-eslint/parser": "^6.15.0",
    "eslint": "^8.56.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-prettier": "^5.1.2",
    "jest": "^29.7.0",
    "prettier": "^3.1.1",
    "prisma": "^5.7.0",
    "source-map-support": "^0.5.21",
    "supertest": "^6.3.3",
    "ts-jest": "^29.1.1",
    "ts-loader": "^9.5.1",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.3.3"
  },
  "jest": {
    "moduleFileExtensions": ["js", "json", "ts"],
    "rootDir": "src",
    "testRegex": ".*\\.spec\\.ts$",
    "transform": {
      "^.+\\.(t|j)s$": "ts-jest"
    },
    "collectCoverageFrom": ["**/*.(t|j)s"],
    "coverageDirectory": "../coverage",
    "testEnvironment": "node"
  }
}
```

---

## README.md

См. файл `README.md` в корне проекта для полной информации о проекте.

**Основные моменты:**
- Проект разделен на две части: `/hr-app` (Frontend) и `/hr-api` (Backend)
- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS, Shadcn UI
- Backend: NestJS 10, PostgreSQL, Prisma ORM, JWT аутентификация
- Алгоритм сопоставления: оценка по шкале 1-4 с учетом важности требований

---

## Конфигурационные файлы

### Frontend: next.config.ts

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
```

### Frontend: tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts",
    "**/*.mts"
  ],
  "exclude": ["node_modules"]
}
```

### Frontend: tailwind.config.ts

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    fontFamily: {
      sans: ['Inter', 'sans-serif'],
    },
    extend: {
      screens: {
        xs: '320px',
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          light: "hsl(var(--primary-light))",
          dark: "hsl(var(--primary-dark))",
          50: "hsl(var(--primary-50))",
          100: "hsl(var(--primary-100))",
          200: "hsl(var(--primary-200))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          light: "hsl(var(--accent-light))",
          dark: "hsl(var(--accent-dark))",
          50: "hsl(var(--accent-50))",
          100: "hsl(var(--accent-100))",
          200: "hsl(var(--accent-200))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        info: "hsl(var(--info))",
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        score: {
          low: "hsl(var(--score-low))",
          warning: "hsl(var(--score-warning))",
          good: "hsl(var(--score-good))",
          excellent: "hsl(var(--score-excellent))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      backgroundImage: {
        "gradient-primary": "var(--gradient-primary)",
        "gradient-accent": "var(--gradient-accent)",
        "gradient-hero": "var(--gradient-hero)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        DEFAULT: "var(--shadow-md)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      transitionProperty: {
        base: "var(--transition-base)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
```

### Frontend: components.json (Shadcn UI)

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {}
}
```

### Backend: .env.example (пример)

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/talentmatch?schema=public"

# JWT
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Server
PORT=4000
NODE_ENV=development

# Frontend
FRONTEND_URL=http://localhost:3000
```

---

## Структура каталогов

### Общая структура проекта

```
hr/
├── hr-app/              # Frontend приложение (Next.js)
│   ├── public/          # Статические файлы
│   ├── src/
│   │   ├── app/         # Страницы приложения (App Router)
│   │   ├── components/  # React компоненты
│   │   ├── lib/         # Утилиты и вспомогательные функции
│   │   ├── store/       # Глобальное состояние (Zustand)
│   │   ├── types/       # TypeScript типы
│   │   └── hooks/       # React хуки
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── tailwind.config.ts
│
├── hr-api/              # Backend приложение (NestJS)
│   ├── prisma/
│   │   └── schema.prisma  # Схема базы данных
│   ├── src/
│   │   ├── auth/        # Модуль аутентификации
│   │   ├── users/        # Модуль пользователей
│   │   ├── resumes/      # Модуль резюме
│   │   ├── vacancies/    # Модуль вакансий
│   │   ├── matching/     # Модуль сопоставления
│   │   ├── prisma/      # Prisma сервис
│   │   ├── common/       # Общие типы и утилиты
│   │   ├── app.module.ts # Корневой модуль
│   │   └── main.ts       # Точка входа
│   └── package.json
│
└── README.md
```

### Frontend: src/app/ (App Router структура)

```
src/app/
├── layout.tsx              # Корневой layout
├── page.tsx                 # Главная страница
├── providers.tsx            # Провайдеры (React Query, Zustand)
├── globals.css              # Глобальные стили
│
├── auth/                    # Аутентификация
│   ├── candidate/
│   │   ├── login/
│   │   └── register/
│   └── employer/
│       ├── login/
│       └── register/
│
├── candidate/               # Личный кабинет кандидата
│   ├── dashboard/           # Дашборд
│   ├── resumes/            # Управление резюме
│   ├── matches/            # Совпадения с вакансиями
│   ├── invitations/        # Приглашения на собеседование
│   ├── self-assessment/    # Заполнение карты самооценки
│   ├── views/              # Просмотры резюме
│   ├── profile/            # Профиль
│   └── settings/           # Настройки
│
└── employer/                # Личный кабинет работодателя
    ├── dashboard/           # Дашборд
    ├── vacancies/          # Управление вакансиями
    ├── matches/            # Совпадения с кандидатами
    ├── candidates/         # Просмотр кандидатов
    ├── analytics/          # Аналитика
    ├── profile/            # Профиль
    └── settings/           # Настройки
```

### Frontend: src/components/

```
src/components/
├── dashboard/              # Компоненты дашборда
│   ├── layout.tsx          # Layout дашборда
│   ├── sidebar.tsx         # Боковая панель
│   ├── header.tsx          # Шапка
│   └── mobile-nav.tsx      # Мобильная навигация
│
├── forms/                  # Формы
│   ├── resume/             # Формы резюме
│   ├── vacancy/            # Формы вакансий
│   └── self-assessment/    # Формы самооценки
│
├── matching/               # Компоненты сопоставления
│   ├── match-card.tsx      # Карточка совпадения
│   └── match-breakdown.tsx # Детали совпадения
│
├── ui/                     # UI компоненты (Shadcn)
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── select.tsx
│   └── ...                 # Другие UI компоненты
│
├── home/                   # Компоненты главной страницы
├── layout/                 # Компоненты макета
└── self-assessment/        # Компоненты самооценки
```

### Backend: src/ (NestJS модульная структура)

```
src/
├── app.module.ts           # Корневой модуль приложения
├── main.ts                 # Точка входа, настройка CORS, Swagger
│
├── auth/                   # Модуль аутентификации
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── dto/                # DTO для регистрации/входа
│   ├── guards/             # JWT guards
│   └── strategies/         # Passport strategies
│
├── users/                  # Модуль пользователей
│   ├── users.module.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── dto/                # DTO для обновления профилей
│
├── resumes/                # Модуль резюме
│   ├── resumes.module.ts
│   ├── resumes.controller.ts
│   ├── resumes.service.ts
│   └── dto/                # DTO для создания/обновления резюме
│
├── vacancies/              # Модуль вакансий
│   ├── vacancies.module.ts
│   ├── vacancies.controller.ts
│   ├── vacancies.service.ts
│   └── dto/                # DTO для создания/обновления вакансий
│
├── matching/               # Модуль сопоставления
│   ├── matching.module.ts
│   ├── matching.controller.ts
│   ├── matching.service.ts
│   ├── self-assessment.service.ts
│   └── dto/                # DTO для совпадений, приглашений, самооценки
│
├── prisma/                 # Prisma интеграция
│   ├── prisma.module.ts
│   └── prisma.service.ts
│
└── common/                 # Общие типы и утилиты
    └── types/
        └── index.ts        # BaseResponse, UserType и др.
```

### Backend: prisma/schema.prisma

Основные модели:
- `User` - пользователи системы
- `CandidateProfile` - профиль кандидата
- `EmployerProfile` - профиль работодателя
- `Resume` - резюме
- `Vacancy` - вакансии
- `Match` - совпадения резюме и вакансий
- `Invitation` - приглашения на собеседование
- `SelfAssessmentCard` - карты самооценки
- `VacancySelfAssessmentTemplate` - шаблоны вопросов для вакансий

---

## Ключевые архитектурные решения

### Frontend
- **App Router** (Next.js 13+) для маршрутизации
- **Server Components** по умолчанию, Client Components с `'use client'`
- **Zustand** для глобального состояния (аутентификация)
- **React Hook Form + Zod** для валидации форм
- **Axios** с interceptors для автоматической авторизации
- **Shadcn UI** как компонентная библиотека

### Backend
- **Модульная архитектура NestJS** - каждый домен в отдельном модуле
- **Prisma ORM** для работы с БД
- **JWT аутентификация** с refresh tokens
- **DTO + class-validator** для валидации входных данных
- **Swagger** для документации API
- **Guards** для защиты маршрутов

### База данных
- **PostgreSQL** как основная СУБД
- **Prisma Migrations** для управления схемой
- **Связи через Prisma Relations** (one-to-one, one-to-many, many-to-many)

---

## Переменные окружения

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/talentmatch
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

---

## Запуск проекта

### Frontend
```bash
cd hr-app
npm install
npm run dev  # http://localhost:3000
```

### Backend
```bash
cd hr-api
npm install
cp .env.example .env  # Настроить переменные окружения
npx prisma migrate dev  # Применить миграции
npm run start:dev  # http://localhost:4000
```

### Swagger документация
После запуска бэкенда доступна по адресу: `http://localhost:4000/api/docs`

