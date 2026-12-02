# Документация для фронтенд-инженера

## 📋 Содержание
- [Структура страниц (App Router)](#структура-страниц-app-router)
- [Компоненты](#компоненты)
- [UI-библиотека](#ui-библиотека)
- [Управление состоянием](#управление-состоянием)
- [Хуки](#хуки)
- [API клиент](#api-клиент)

---

## Структура страниц (App Router)

### Главный layout: `src/app/layout.tsx`

```typescript
import type { Metadata } from 'next'
import { Providers } from './providers'
import './globals.css'
import { Toaster } from "@/components/ui/toast"

export const metadata: Metadata = {
  title: 'TalentMatch - Платформа подбора персонала',
  description: 'Автоматизированная платформа с объективной оценкой кандидатов',
  icons: {
    icon: [{ url: '/favicon.ico' }],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="bg-background text-foreground page-transition" suppressHydrationWarning>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
```

### Провайдеры: `src/app/providers.tsx`

```typescript
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 минута
        refetchOnWindowFocus: false,
      },
    },
  }))

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}
```

### Структура страниц

#### Кандидат: `src/app/candidate/`

```
candidate/
├── dashboard/page.tsx           # Личный кабинет
├── resumes/
│   ├── page.tsx                 # Список резюме
│   ├── new/page.tsx             # Создание резюме
│   └── [id]/page.tsx            # Редактирование резюме
├── matches/
│   ├── page.tsx                 # Список совпадений
│   └── [id]/page.tsx            # Детали совпадения
├── invitations/
│   ├── page.tsx                 # Список приглашений
│   └── [id]/page.tsx            # Детали приглашения
├── self-assessment/
│   └── [id]/page.tsx            # Заполнение карты самооценки
├── views/page.tsx               # Просмотры резюме
├── profile/page.tsx             # Профиль
└── settings/page.tsx             # Настройки
```

#### Работодатель: `src/app/employer/`

```
employer/
├── dashboard/page.tsx           # Личный кабинет
├── vacancies/
│   ├── page.tsx                 # Список вакансий
│   ├── new/page.tsx             # Создание вакансии
│   └── [id]/page.tsx            # Редактирование вакансии
├── matches/
│   ├── page.tsx                 # Список совпадений
│   └── [id]/page.tsx            # Детали совпадения
├── candidates/
│   ├── page.tsx                 # Список кандидатов
│   └── [id]/page.tsx            # Профиль кандидата
├── analytics/page.tsx           # Аналитика
├── profile/page.tsx             # Профиль
└── settings/page.tsx            # Настройки
```

### Пример страницы: `src/app/candidate/dashboard/page.tsx`

```typescript
'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, Building, Star, Clock, TrendingUp, PlusCircle, ExternalLink, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useAuthStore } from '@/store/auth'

export default function CandidateDashboard() {
  const user = useAuthStore((state) => state.user)
  const [resumes, setResumes] = useState([])
  const [matchedVacancies, setMatchedVacancies] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Загрузка данных
    fetchData()
  }, [])

  return (
    <DashboardLayout userType="candidate">
      <div className="space-y-6">
        {/* Статистика */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Карточки статистики */}
        </div>
        
        {/* Контент */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Резюме и вакансии */}
        </div>
      </div>
    </DashboardLayout>
  )
}
```

---

## Компоненты

### Структура компонентов

```
src/components/
├── dashboard/              # Компоненты дашборда
│   ├── layout.tsx          # Основной layout с сайдбаром
│   ├── sidebar.tsx         # Боковая панель навигации
│   ├── header.tsx          # Шапка с пользователем
│   └── mobile-nav.tsx      # Мобильная навигация
│
├── forms/                  # Формы
│   ├── resume/
│   │   ├── education-form.tsx
│   │   ├── experience-form.tsx
│   │   └── skills-form.tsx
│   ├── vacancy/
│   │   ├── requirements-form.tsx
│   │   └── self-assessment-form.tsx
│   └── self-assessment/
│       ├── complete-self-assessment-form.tsx
│       └── create-self-assessment-form.tsx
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
│   ├── dialog.tsx
│   ├── alert-dialog.tsx
│   ├── toast.tsx
│   └── ...
│
├── home/                   # Компоненты главной страницы
│   ├── Hero.tsx
│   ├── Features.tsx
│   ├── HowItWorks.tsx
│   └── ...
│
└── layout/                 # Компоненты макета
    ├── Header.tsx
    └── Footer.tsx
```

### Пример компонента: `src/components/matching/match-card.tsx`

```typescript
'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Building, MapPin, Star, Mail, FileText, X } from 'lucide-react'
import { Match, ResumeMatch, VacancyMatch } from '@/types/matching'
import { useToast } from '@/components/ui/use-toast'
import { apiClient, matchingAPI } from '@/lib/api-client'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

interface MatchCardProps {
  match: ResumeMatch | VacancyMatch
  userType: 'candidate' | 'employer'
  onInterestUpdate?: (matchId: string, interested: boolean) => void
}

export function MatchCard({ match, userType, onInterestUpdate }: MatchCardProps) {
  const [isInterested, setIsInterested] = useState(
    userType === 'candidate' ? match.candidateInterested : match.employerInterested
  )
  const [isLoading, setIsLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()

  // Логика компонента...

  return (
    <Card>
      <CardContent>
        {/* Содержимое карточки */}
      </CardContent>
    </Card>
  )
}
```

### Dashboard Layout: `src/components/dashboard/layout.tsx`

```typescript
'use client'

import { ReactNode } from 'react'
import { Sidebar } from './sidebar'
import { Header } from './header'
import { MobileNav } from './mobile-nav'

interface DashboardLayoutProps {
  children: ReactNode
  userType: 'candidate' | 'employer'
}

export function DashboardLayout({ children, userType }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar userType={userType} />
      <div className="lg:pl-64">
        <Header userType={userType} />
        <main className="p-6">
          {children}
        </main>
      </div>
      <MobileNav userType={userType} />
    </div>
  )
}
```

---

## UI-библиотека

### Shadcn UI

Проект использует **Shadcn UI** - набор компонентов на базе Radix UI и Tailwind CSS.

**Конфигурация:** `components.json`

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
  }
}
```

### Используемые компоненты

- **Button** - кнопки с вариантами (default, outline, ghost, destructive)
- **Card** - карточки для контента
- **Input** - поля ввода
- **Select** - выпадающие списки
- **Dialog** - модальные окна
- **AlertDialog** - диалоги подтверждения
- **Toast** - уведомления
- **Badge** - бейджи для статусов
- **Checkbox** - чекбоксы
- **Progress** - прогресс-бары
- **Skeleton** - скелетоны загрузки

### Пример использования Button

```typescript
import { Button } from '@/components/ui/button'

<Button variant="default" size="sm">
  Отправить
</Button>

<Button variant="outline" size="lg">
  Отмена
</Button>

<Button variant="destructive">
  Удалить
</Button>
```

### Tailwind CSS

**Конфигурация:** `tailwind.config.ts`

Основные особенности:
- Темная тема через `dark:` префикс
- Кастомные цвета через CSS переменные
- Адаптивные breakpoints (xs: 320px, sm, md, lg, xl, 2xl)
- Кастомные анимации и transitions

**Глобальные стили:** `src/app/globals.css`

Содержит:
- CSS переменные для цветов
- Кастомные анимации (shimmer, fade-in)
- Стили для типографики
- Touch-friendly стили для мобильных

---

## Управление состоянием

### Zustand Store: `src/store/auth.ts`

```typescript
import { create } from 'zustand'

interface User {
  id: string
  email: string
  userType: 'candidate' | 'employer'
  name: string
}

interface AuthStore {
  user: User | null
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => {
    set({ user: null, isAuthenticated: false })
    localStorage.removeItem('token')
  },
}))
```

### Использование в компонентах

```typescript
'use client'

import { useAuthStore } from '@/store/auth'

export function MyComponent() {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const setUser = useAuthStore((state) => state.setUser)
  const logout = useAuthStore((state) => state.logout)

  // Использование...
}
```

### React Query для серверного состояния

Используется для кеширования и синхронизации данных с API:

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { matchingAPI } from '@/lib/api-client'

// Получение данных
const { data, isLoading, error } = useQuery({
  queryKey: ['matches', userId],
  queryFn: () => matchingAPI.getCandidateMatches(),
})

// Мутация
const mutation = useMutation({
  mutationFn: (data) => matchingAPI.updateInterest(matchId, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['matches'] })
  },
})
```

---

## Хуки

### useAutoSave: `src/hooks/useAutoSave.ts`

Хук для автоматического сохранения данных формы в IndexedDB:

```typescript
import { useAutoSave } from '@/hooks/useAutoSave'

const { restoreData, getLastSaveTime, saveNow } = useAutoSave({
  data: formData,
  saveKey: 'resume-draft',
  onSave: async (data) => {
    // Кастомная логика сохранения
  },
  interval: 5000, // 5 секунд
  enabled: true,
  showNotification: false,
})
```

**Особенности:**
- Автоматическое сохранение каждые N секунд
- Сохранение в IndexedDB для восстановления при перезагрузке
- Опциональные уведомления о сохранении
- Функция восстановления данных

---

## API клиент

### Основной клиент: `src/lib/api-client.ts`

```typescript
import axios from 'axios'

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor для добавления токена
apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (token && token !== 'demo-token-no-auth') {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor для обработки ошибок
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/auth/candidate/login'
    }
    return Promise.reject(error)
  }
)
```

### API методы

```typescript
// Auth API
export const authAPI = {
  registerCandidate: (data) => apiClient.post('/auth/candidate/register', data),
  loginCandidate: (data) => apiClient.post('/auth/login', data),
  registerEmployer: (data) => apiClient.post('/auth/employer/register', data),
  loginEmployer: (data) => apiClient.post('/auth/login', data),
}

// Matching API
export const matchingAPI = {
  getCandidateMatches: () => apiClient.get('/matching/candidate/matches'),
  getEmployerMatches: () => apiClient.get('/matching/employer/matches'),
  updateInterest: (matchId, data) => apiClient.put(`/matching/match/${matchId}/interest`, data),
  createInvitation: (data) => apiClient.post('/matching/invitations', data),
  createSelfAssessmentCard: (data) => apiClient.post('/matching/self-assessment', data),
  sendSelfAssessmentToCandidate: (cardId) => apiClient.post(`/matching/self-assessment/${cardId}/send`),
  completeSelfAssessment: (cardId, data) => apiClient.post(`/matching/self-assessment/candidate/${cardId}/complete`, data),
  revokeSelfAssessmentCard: (cardId) => apiClient.post(`/matching/self-assessment/${cardId}/revoke`),
  revokeInvitation: (invitationId) => apiClient.delete(`/matching/invitations/${invitationId}`),
}

// Resumes API
export const resumesAPI = {
  getAll: () => apiClient.get('/resumes'),
  getById: (id) => apiClient.get(`/resumes/${id}`),
  create: (data) => apiClient.post('/resumes', data),
  update: (id, data) => apiClient.put(`/resumes/${id}`, data),
  delete: (id) => apiClient.delete(`/resumes/${id}`),
}

// Vacancies API
export const vacanciesAPI = {
  getAll: () => apiClient.get('/vacancies'),
  getById: (id) => apiClient.get(`/vacancies/${id}`),
  create: (data) => apiClient.post('/vacancies', data),
  update: (id, data) => apiClient.put(`/vacancies/${id}`, data),
  delete: (id) => apiClient.delete(`/vacancies/${id}`),
}
```

---

## TypeScript типы

### Типы для совпадений: `src/types/matching.ts`

```typescript
export interface Match {
  id: string
  resumeId: string
  vacancyId: string
  score: number
  criteriaScores: CriteriaScore[]
  candidateInterested: boolean
  employerInterested: boolean
  createdAt: string
  updatedAt: string
}

export interface ResumeMatch extends Match {
  vacancy: Vacancy
}

export interface VacancyMatch extends Match {
  resume: Resume
}

export interface SelfAssessmentCard {
  id: string
  matchId: string
  status: 'DRAFT' | 'SENT_TO_CANDIDATE' | 'COMPLETED'
  candidateScore?: number
  items: SelfAssessmentItem[]
  createdAt: string
  updatedAt: string
}
```

### Типы для резюме: `src/types/resume.ts`

```typescript
export interface Resume {
  id: string
  candidateId: string
  title: string
  summary: string
  isActive: boolean
  experiences: ResumeExperience[]
  educations: ResumeEducation[]
  skills: ResumeSkill[]
  createdAt: string
  updatedAt: string
}
```

### Типы для вакансий: `src/types/vacancy.ts`

```typescript
export interface Vacancy {
  id: string
  employerId: string
  title: string
  description: string
  location: string
  salary?: string
  isActive: boolean
  requirements: VacancyRequirement[]
  selfAssessmentItems?: SelfAssessmentItem[]
  createdAt: string
  updatedAt: string
}
```

---

## Утилиты

### `src/lib/utils.ts`

```typescript
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### `src/lib/score-utils.ts`

Утилиты для работы с оценками:

```typescript
export function getScoreColor(score: number): string {
  if (score >= 3.8) return 'text-green-500'
  if (score >= 3.4) return 'text-amber-500'
  return 'text-blue-500'
}

export function getScoreInfo(score: number) {
  if (score >= 3.8) return { label: 'Отлично', color: 'green' }
  if (score >= 3.4) return { label: 'Хорошо', color: 'amber' }
  return { label: 'Удовлетворительно', color: 'blue' }
}
```

---

## Формы и валидация

### React Hook Form + Zod

Пример формы:

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const formSchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  description: z.string().min(10, 'Описание должно быть не менее 10 символов'),
})

type FormValues = z.infer<typeof formSchema>

export function MyForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
    },
  })

  const onSubmit = async (data: FormValues) => {
    // Отправка данных
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Название</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
```

---

## Роутинг

Next.js App Router использует файловую систему для маршрутизации:

- `app/page.tsx` → `/`
- `app/candidate/dashboard/page.tsx` → `/candidate/dashboard`
- `app/candidate/resumes/[id]/page.tsx` → `/candidate/resumes/:id`

Динамические маршруты через `[id]`, `[slug]` и т.д.

---

## Стилизация

### Tailwind CSS классы

```typescript
// Адаптивные классы
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

// Темная тема
<div className="bg-background dark:bg-background-dark">

// Кастомные цвета
<div className="text-primary bg-primary-50">

// Анимации
<div className="transition-all duration-200 hover:scale-110">
```

### CSS переменные

Определены в `globals.css`:
- `--primary`, `--secondary`, `--accent`
- `--background`, `--foreground`
- `--border`, `--ring`
- `--score-low`, `--score-good`, `--score-excellent`

---

## Лучшие практики

1. **Server Components по умолчанию** - используйте `'use client'` только когда нужно
2. **Типизация** - все компоненты и функции должны быть типизированы
3. **Валидация форм** - всегда используйте Zod схемы
4. **Обработка ошибок** - используйте try/catch и toast для уведомлений
5. **Загрузка данных** - используйте React Query для кеширования
6. **Доступность** - используйте семантические HTML и ARIA атрибуты
7. **Производительность** - используйте `useMemo` и `useCallback` где необходимо

