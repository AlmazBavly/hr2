npmтз# Список файлов для UI/UX ревью

Этот документ содержит список ключевых файлов приложения, которые необходимо показать UI/UX дизайнеру для получения рекомендаций по улучшению интерфейса.

## 📋 Структура документа

Файлы организованы по категориям для удобного навигации и понимания структуры приложения.

---

## 🎨 1. ДИЗАЙН-СИСТЕМА И СТИЛИ

### Цветовая палитра и темы

#### `hr-app/src/app/globals.css` - Основные стили, цветовая палитра, CSS переменные, градиенты, типографика

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

/* Добавляем утилиты для градиентов */
.bg-gradient-hero {
  background: linear-gradient(135deg, hsl(217 91% 35%) 0%, hsl(217 91% 50%) 50%, hsl(14 90% 58%) 100%);
  background-size: 200% 200%;
  animation: gradient-shift 15s ease infinite;
}

.bg-gradient-primary {
  background: linear-gradient(135deg, hsl(217 91% 35%) 0%, hsl(217 91% 45%) 100%);
}

.bg-gradient-accent {
  background: linear-gradient(135deg, hsl(14 90% 58%) 0%, hsl(14 90% 68%) 100%);
}

/* Стилизация текста с градиентом */
.text-gradient {
  background: linear-gradient(135deg, hsl(217 91% 35%) 0%, hsl(14 90% 58%) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  background-size: 200% 200%;
  animation: gradient-shift 6s ease infinite;
}

/* Анимация для градиентов */
@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 216 28% 16%;

    --card: 0 0% 100%;
    --card-foreground: 216 28% 16%;

    /* Primary: Professional Deep Blue */
    --primary: 217 91% 35%;
    --primary-foreground: 0 0% 100%;
    --primary-light: 217 91% 45%;
    --primary-dark: 217 91% 25%;

    /* Accent: Coral/Orange for CTAs */
    --accent: 14 90% 58%;
    --accent-foreground: 0 0% 100%;
    --accent-light: 14 90% 68%;
    --accent-dark: 14 90% 48%;

    --secondary: 210 30% 96%;
    --secondary-foreground: 216 28% 16%;
    --muted: 210 30% 94%;
    --muted-foreground: 216 15% 48%;

    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;
    
    --border: 214 24% 88%;
    --input: 214 24% 88%;
    --ring: 217 91% 35%;

    --radius: 0.75rem;
  }

  .dark {
    --background: 216 28% 8%;
    --foreground: 210 30% 96%;
    --primary: 217 91% 55%;
    /* ... остальные переменные для темной темы */
  }

  body {
    background-color: hsl(var(--background));
    color: hsl(var(--foreground));
    font-family: 'Inter', sans-serif;
    font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  }
  
  /* Улучшенная типографика */
  h1, h2, h3, h4, h5, h6 {
    font-weight: 500;
    letter-spacing: -0.025em;
  }
}
```

#### `hr-app/tailwind.config.ts` - Конфигурация Tailwind CSS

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
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          light: "hsl(var(--primary-light))",
          dark: "hsl(var(--primary-dark))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          light: "hsl(var(--accent-light))",
          dark: "hsl(var(--accent-dark))",
        },
        // ... остальные цвета
      },
      backgroundImage: {
        "gradient-primary": "var(--gradient-primary)",
        "gradient-accent": "var(--gradient-accent)",
        "gradient-hero": "var(--gradient-hero)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
```

### UI Компоненты (Shadcn/ui)

#### `hr-app/src/components/ui/button.tsx` - Кнопки

```tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md gap-1.5 px-3",
        lg: "h-10 rounded-md px-6",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
```

#### `hr-app/src/components/ui/card.tsx` - Карточки

```tsx
import * as React from "react"
import { cn } from "@/lib/utils"

function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card text-card-foreground shadow-sm",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }) {
  return (
    <div
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }) {
  return (
    <h3
      className={cn("text-2xl font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }) {
  return (
    <p
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }) {
  return (
    <div
      className={cn("p-6 pt-0", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent }
```

---

## 🏠 2. ГЛАВНАЯ СТРАНИЦА (Landing Page)

### Основные компоненты

#### `hr-app/src/app/page.tsx` - Главная страница

```tsx
import { Header } from '@/components/layout/Header'
import { Hero } from '@/components/home/Hero'
import { HowItWorks } from '@/components/home/HowItWorks'
import { Features } from '@/components/home/Features'
import { Monetization } from '@/components/home/Monetization'
import { Footer } from '@/components/layout/Footer'
import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <div className="py-12 text-center">
          <h2 className="text-gradient mb-6">Тестируйте наше приложение</h2>
          <Link href="/test-login" className="inline-block">
            <button className="bg-gradient-primary hover-lift px-8 py-4 rounded-lg text-primary-foreground font-bold text-lg shadow-lg">
              Тестовый вход в личные кабинеты
            </button>
          </Link>
        </div>
        <div id="how-it-works">
          <HowItWorks />
        </div>
        <div id="features">
          <Features />
        </div>
        <div id="monetization">
          <Monetization />
        </div>
      </main>
      <Footer />
    </div>
  )
}
```

#### `hr-app/src/components/home/Hero.tsx` - Hero секция

```tsx
'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Users, Briefcase } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-hero">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden opacity-10">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary-light rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="container relative z-10 px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Main heading */}
          <h1 className="text-5xl md:text-7xl font-bold text-primary-foreground leading-tight tracking-tight">
            Найдите идеального
            <br />
            <span className="text-primary-foreground">
              <span className="text-gradient">кандидата</span> за минуты
            </span>
          </h1>

          {/* Description */}
          <p className="text-xl md:text-2xl text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
            Автоматизированная платформа с объективной оценкой кандидатов.
            Мгновенное сопоставление резюме и вакансий на основе четких критериев.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Link href="/auth/candidate/register">
              <Button
                size="lg"
                className="bg-accent hover:bg-accent-dark text-accent-foreground shadow-xl hover:shadow-2xl transition-all duration-300 group min-w-[200px]"
              >
                <Users className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                Я кандидат
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>

            <Link href="/auth/employer/register">
              <Button
                size="lg"
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-primary-foreground border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 group min-w-[200px]"
              >
                <Briefcase className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                Я работодатель
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { number: '1-4', label: 'Шкала оценки', description: 'Объективная система баллов' },
              { number: '3+', label: 'Минимум для матча', description: 'Только релевантные совпадения' },
              { number: '100%', label: 'Автоматизация', description: 'Без ручной обработки' },
            ].map((stat, index) => (
              <div
                key={index}
                className="bg-background/80 backdrop-blur-md rounded-2xl p-6 border border-border/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <div className="text-4xl font-bold text-accent mb-2">{stat.number}</div>
                <div className="text-primary-foreground font-semibold mb-1">{stat.label}</div>
                <div className="text-sm text-primary-foreground/80">{stat.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
```

#### `hr-app/src/components/home/HowItWorks.tsx` - Секция "Как это работает"

```tsx
'use client'

import { Card } from '@/components/ui/card'
import { FileText, Calculator, CheckCircle, MessageSquare } from 'lucide-react'

const steps = [
  {
    icon: FileText,
    title: 'Заполнение данных',
    candidateDesc: 'Кандидат заполняет структурированное резюме по шаблону',
    employerDesc: 'Работодатель создает профиль вакансии с требованиями',
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: Calculator,
    title: 'Автоматическая оценка',
    candidateDesc: 'Система сравнивает резюме со всеми вакансиями',
    employerDesc: 'Алгоритм анализирует все резюме по критериям вакансии',
    color: 'text-accent',
    bg: 'bg-accent/10',
  },
  {
    icon: CheckCircle,
    title: 'Результаты (оценка 1-4)',
    candidateDesc: 'Кандидат видит вакансии с оценкой 3+ и может откликнуться',
    employerDesc: 'Работодатель получает список кандидатов с оценкой 3+',
    color: 'text-primary-light',
    bg: 'bg-primary-light/10',
  },
  {
    icon: MessageSquare,
    title: 'Связь и собеседование',
    candidateDesc: 'Получение приглашений от работодателей',
    employerDesc: 'Приглашение подходящих кандидатов на собеседование',
    color: 'text-accent-dark',
    bg: 'bg-accent-dark/10',
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Как это работает?
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Простой и прозрачный процесс для кандидатов и работодателей
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {steps.map((step, index) => (
            <Card key={index} className="p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl ${step.bg} mb-4`}>
                <step.icon className={`w-7 h-7 ${step.color}`} />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">{step.title}</h3>
              <div className="space-y-3">
                <div className="bg-primary/5 rounded-lg p-3 border-l-2 border-primary">
                  <p className="text-xs font-semibold text-primary mb-1">Для кандидата:</p>
                  <p className="text-sm text-foreground/80">{step.candidateDesc}</p>
                </div>
                <div className="bg-accent/5 rounded-lg p-3 border-l-2 border-accent">
                  <p className="text-xs font-semibold text-accent mb-1">Для работодателя:</p>
                  <p className="text-sm text-foreground/80">{step.employerDesc}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Scoring explanation */}
        <Card className="p-8 bg-gradient-primary border-none shadow-xl text-primary-foreground">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-3xl font-bold mb-4">Система оценки 1-4</h3>
            <p className="text-lg mb-6 opacity-90">
              Каждый критерий оценивается по шкале от 1 до 4 баллов. 
              Итоговая оценка — среднее значение по всем критериям.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { score: '1', label: 'Не соответствует', emoji: '❌' },
                { score: '2', label: 'Частично подходит', emoji: '⚠️' },
                { score: '3', label: 'Соответствует', emoji: '✅' },
                { score: '4', label: 'Идеально', emoji: '⭐' },
              ].map((item, idx) => (
                <div key={idx} className="bg-background/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="text-3xl mb-2">{item.emoji}</div>
                  <div className="text-2xl font-bold mb-1">{item.score}</div>
                  <div className="text-sm opacity-80">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}
```

#### `hr-app/src/components/layout/Header.tsx` - Шапка сайта

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/20 bg-transparent backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-primary">
            <span className="text-2xl font-bold text-primary-foreground">HR</span>
          </div>
          <span className="font-bold text-xl text-primary-foreground hidden sm:inline">TalentMatch</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <a 
            href="#how-it-works" 
            className="text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground transition-colors"
          >
            Как работает
          </a>
          <a 
            href="#features" 
            className="text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground transition-colors"
          >
            Преимущества
          </a>
        </nav>

        {/* Auth Links */}
        <div className="hidden md:flex items-center space-x-2">
          <Link href="/auth/candidate/login">
            <Button variant="ghost" size="sm" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/10">
              Войти
            </Button>
          </Link>
          <Link href="/auth/employer/register">
            <Button size="sm" className="bg-accent hover:bg-accent-dark text-accent-foreground">
              Начать
            </Button>
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-primary-foreground"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/20 bg-transparent backdrop-blur-sm">
          <nav className="flex flex-col space-y-4 p-4">
            {/* ... мобильное меню ... */}
          </nav>
        </div>
      )}
    </header>
  )
}
```

---

## 🔐 3. АУТЕНТИФИКАЦИЯ

### Страницы входа и регистрации

#### `hr-app/src/app/auth/candidate/register/page.tsx` - Регистрация кандидата

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, Users } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'

const registerSchema = z.object({
  fullName: z.string().min(2, 'Имя должно содержать минимум 2 символа'),
  email: z.string().email('Введите корректный email адрес'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  confirmPassword: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Пароли не совпадают",
  path: ["confirmPassword"],
})

export default function CandidateRegister() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data) {
    setIsLoading(true)
    try {
      // API call...
      router.push('/candidate/dashboard')
    } catch (error) {
      toast({
        title: 'Ошибка регистрации',
        description: 'Что-то пошло не так. Попробуйте снова.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="p-8 shadow-xl">
          <div className="flex items-center justify-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center">
              <Users className="w-8 h-8 text-primary" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-center text-foreground mb-2">
            Регистрация кандидата
          </h1>
          <p className="text-center text-muted-foreground mb-8">
            Создайте аккаунт и найдите работу мечты
          </p>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="fullName">Полное имя</Label>
              <Input 
                id="fullName" 
                placeholder="Иван Иванов" 
                {...register('fullName')}
                disabled={isLoading}
              />
              {errors.fullName && (
                <p className="text-sm text-destructive">{errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="ivan@example.com" 
                {...register('email')}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Пароль</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                {...register('password')}
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary-dark text-primary-foreground"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
```

**Что оценить:**
- Простота и понятность форм
- Визуальная иерархия
- Обработка ошибок
- UX процесса регистрации

---

## 👤 4. ЛИЧНЫЙ КАБИНЕТ КАНДИДАТА

### Дашборд
- **`hr-app/src/app/candidate/dashboard/page.tsx`** - Главная страница кабинета (статистика, карточки, быстрые действия)

**Основные компоненты:**
- **Карточки статистики** с выровненными цифрами (tabular-nums) и центрированными названиями:
  - **ПРОСМОТРЫ** (Eye icon) - количество просмотров за последние 30 дней, тренд изменения, ссылка на историю
  - **ИЗБРАННЫЕ** (Heart icon) - количество сохраненных вакансий, ссылка на список избранного
  - Удалены карточки: "Мои резюме", "Совпадения", "Приглашения"
  - Иконки расположены в правом верхнем углу карточек (absolute top-4 right-4)
  - Названия карточек центрированы (text-center)
- **Секция "Рекомендуемые вакансии"**:
  - Заголовок и описание центрированы
  - Отображаются только новые вакансии за неделю
  - В карточках вакансий:
    - Убрано дублирование процента и звезд из бейджа (процент отображается только в ScoreRing справа)
    - Добавлена кнопка "В избранное" (Heart icon) рядом с кнопкой "Посмотреть"
    - Отображается только статус приглашения (без процента и звезд в бейдже)
    - ScoreRing справа показывает процент совпадения
  - Кнопка "Просмотреть все совпадения" для перехода к полному списку
- **Удалена секция "Мои резюме"** снизу (информация перенесена в навигацию "Мои резюме")
- **Быстрые действия** - кнопка "Создать резюме" в шапке
- **Полезные подсказки** (HelpfulHint) - для новых пользователей

**Стили и взаимодействия:**
- Адаптивная сетка карточек статистики (md:grid-cols-2 lg:grid-cols-2)
- Интерактивные карточки статистики с hover-эффектами и переходами
- Карточки вакансий с hover-эффектами (hover:border-primary)
- Кнопка "В избранное" с обработчиком onClick (TODO: интеграция с API)
- Skeleton loading состояния при загрузке данных
- Использование компонентов: Card, CardHeader, CardTitle, CardContent, Button, Badge, ScoreRing, Link

### Навигация

#### `hr-app/src/components/dashboard/sidebar.tsx` - Боковое меню

```tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  Home, User, Briefcase, FileText, Settings, LogOut,
  Users, Bell, Search, BarChart
} from 'lucide-react'

interface SidebarProps {
  userType: 'candidate' | 'employer'
}

export function Sidebar({ userType }: SidebarProps) {
  const pathname = usePathname()

  const candidateItems = [
    { title: 'Главная', href: '/candidate/dashboard', icon: Home },
    { title: 'Мой профиль', href: '/candidate/profile', icon: User },
    { title: 'Мои резюме', href: '/candidate/resumes', icon: FileText },
    { title: 'Подходящие вакансии', href: '/candidate/matches', icon: Search },
    { title: 'Приглашения', href: '/candidate/invitations', icon: Bell },
    { title: 'Настройки', href: '/candidate/settings', icon: Settings },
  ]

  const employerItems = [
    { title: 'Главная', href: '/employer/dashboard', icon: Home },
    { title: 'Профиль компании', href: '/employer/profile', icon: Briefcase },
    { title: 'Мои вакансии', href: '/employer/vacancies', icon: FileText },
    { title: 'Поиск кандидатов', href: '/employer/candidates', icon: Users },
    { title: 'Совпадения', href: '/employer/matches', icon: Search },
    { title: 'Аналитика', href: '/employer/analytics', icon: BarChart },
    { title: 'Настройки', href: '/employer/settings', icon: Settings },
  ]

  const items = userType === 'candidate' ? candidateItems : employerItems

  return (
    <div className="w-64 h-full bg-sidebar-background border-r border-sidebar-border flex flex-col">
      <div className="flex items-center p-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-primary">
          <span className="text-2xl font-bold text-primary-foreground">HR</span>
        </div>
        <span className="font-bold text-xl text-sidebar-foreground ml-2">TalentMatch</span>
      </div>

      <nav className="flex-1 py-6 px-4">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>
                <div
                  className={cn(
                    'flex items-center py-3 px-4 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors',
                    pathname === item.href && 'bg-sidebar-primary text-sidebar-primary-foreground'
                  )}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  <span className="text-sm font-medium">{item.title}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 mt-auto">
        <button className="flex items-center py-3 px-4 w-full rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          <LogOut className="w-5 h-5 mr-3" />
          <span className="text-sm font-medium">Выйти</span>
        </button>
      </div>
    </div>
  )
}
```

### Резюме
- **`hr-app/src/app/candidate/resumes/page.tsx`** - Список резюме

**Основные компоненты:**
- Список резюме с информацией:
  - Название резюме
  - Статус (Активно/Неактивно) с Badge
  - Описание (summary) с line-clamp-2
  - Дата обновления с Clock icon
  - **Количество совпадений** - Badge с текстом "X совпадений" (перенесено из дашборда)
- Кнопка "Создать резюме" в шапке
- Empty state при отсутствии резюме с призывом к действию

**Стили и взаимодействия:**
- Карточки резюме с hover-эффектами (hover:border-primary)
- Адаптивная сетка (space-y-4)
- Использование компонентов: Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge, ListSkeleton, EmptyState

- **`hr-app/src/app/candidate/resumes/new/page.tsx`** - Создание резюме (многошаговая форма)
- **`hr-app/src/app/candidate/resumes/[id]/page.tsx`** - Детальный просмотр резюме

### Формы резюме

#### `hr-app/src/components/forms/resume/experience-form.tsx` - Форма опыта работы

```tsx
'use client'

import { useFieldArray, useFormContext } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Trash2, Plus } from 'lucide-react'
import { ResumeFormValues } from '@/types/resume'

export function ExperienceForm() {
  const { control, watch, setValue } = useFormContext<ResumeFormValues>()
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'experiences',
  })

  const experiences = watch('experiences')

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-xl">Опыт работы</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="space-y-4 rounded-md border p-4 relative"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(index)}
              className="absolute right-2 top-2 h-8 w-8 text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`experiences.${index}.position`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Должность</FormLabel>
                    <FormControl>
                      <Input placeholder="Frontend Developer" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`experiences.${index}.company`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Компания</FormLabel>
                    <FormControl>
                      <Input placeholder="ООО Технологии" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name={`experiences.${index}.isCurrent`}
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="font-normal">
                    Работаю здесь сейчас
                  </FormLabel>
                </FormItem>
              )}
            />

            <div>
              <div className="flex justify-between items-center mb-2">
                <FormLabel>Ключевые достижения</FormLabel>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    const currentAchievements = experiences[index]?.achievements || []
                    setValue(`experiences.${index}.achievements`, [...currentAchievements, ''])
                  }}
                  className="h-8 px-2 text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Добавить достижение
                </Button>
              </div>

              {(experiences[index]?.achievements || []).map((achievement: string, achievementIndex: number) => (
                <div key={achievementIndex} className="flex mb-2">
                  <FormField
                    control={control}
                    name={`experiences.${index}.achievements.${achievementIndex}`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder="Например: Увеличил скорость загрузки сайта на 40%"
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                const currentAchievements = [...(experiences[index]?.achievements || [])]
                                currentAchievements.splice(achievementIndex, 1)
                                setValue(`experiences.${index}.achievements`, currentAchievements)
                              }}
                              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => append({
            position: '',
            company: '',
            location: '',
            startDate: '',
            endDate: '',
            isCurrent: false,
            description: '',
            achievements: [''],
          })}
        >
          <Plus className="h-4 w-4 mr-2" />
          Добавить опыт работы
        </Button>
      </CardContent>
    </Card>
  )
}
```

### Совпадения и приглашения
- **`hr-app/src/app/candidate/matches/page.tsx`** - Список подходящих вакансий (фильтры, поиск)

**Основные компоненты:**
- **Заголовок и описание** с адаптированными обращениями для кандидата:
  - "Здесь вы найдете вакансии, которые соответствуют вашему резюме с оценкой 75% и выше"
- **Фильтры и поиск:**
  - Поиск по названию, описанию, требованиям
  - Фильтр по минимальному совпадению (Все 75%+, От 88%, От 95%)
- **Карточки вакансий** (MatchCard):
  - Для кандидата отображаются кнопки:
    - **"Откликнуться"** (ThumbsUp icon) - выразить интерес к вакансии
    - **"В избранное"** (Heart icon) - сохранить вакансию в избранное
    - **"Подробнее"** - переход на детальную страницу
  - Удалена кнопка "Отклонить" для кандидата
  - При отклике показывается Badge "Откликнулся"
- **Empty state** с адаптированным текстом:
  - "В данный момент нет вакансий, соответствующих вашему резюме с оценкой 75%+. Обновите свое резюме или подождите появления новых вакансий."

**Стили и взаимодействия:**
- Использование компонента MatchCard с userType="candidate"
- Обработка добавления в избранное через onClick с toast-уведомлением
- Адаптивная сетка карточек (space-y-4)
- Использование компонентов: Input, Select, Button, Badge, MatchCard, ScoreRing

- **`hr-app/src/app/candidate/matches/[id]/page.tsx`** - Детальный просмотр вакансии

**Основные компоненты:**
- **Заголовок** с названием вакансии и ScoreRing (процент совпадения)
- **Бейдж с описанием** оценки (getScoreInfo)
- **Удален раздел "Анализ совпадения"** (MatchBreakdown) - доступен только работодателю
- **CTA карточки** с адаптированными обращениями:
  - При оценке ≥75%: "✅ Вы подходите!" с текстом "Ваша оценка X% означает, что вы соответствуете требованиям этой вакансии"
  - При оценке <75%: "⚠️ Частичное соответствие" с рекомендациями
  - Кнопка "Откликнуться" (ThumbsUp icon) - удалена кнопка "Отклонить"
- **Описание вакансии** - полный текст
- **Детали вакансии** (компания, местоположение, тип занятости, зарплата)
- **Требования** - упрощенная карточка:
  - Название требования
  - Бейдж "Обязательно" для обязательных требований
  - **Процент оценки** по критерию (без деталей типа "Минимальный уровень", "Важность")
  - Категория требования
  - **Удалены:** минимальный уровень, важность, комментарии типа "Требуется: 3, у кандидата: 4"

**Стили и взаимодействия:**
- Использование getScorePercentage для отображения процентов вместо баллов
- Цветовое кодирование оценок по критериям (getScoreColor)
- Адаптивная сетка (md:grid-cols-2)
- Использование компонентов: Card, CardHeader, CardTitle, CardContent, Button, Badge, ScoreRing, Link

- **`hr-app/src/app/candidate/invitations/page.tsx`** - Список приглашений (с отображением карт самооценки)
- **`hr-app/src/app/candidate/invitations/[id]/page.tsx`** - Детальный просмотр приглашения
- **`hr-app/src/app/candidate/self-assessment/[id]/page.tsx`** - Страница заполнения карты самооценки
- **`hr-app/src/app/candidate/views/page.tsx`** - История просмотров резюме

### Карта самооценки
- **`hr-app/src/components/forms/self-assessment/complete-self-assessment-form.tsx`** - Форма заполнения карты самооценки кандидатом (формат "Да/Нет")
- **`hr-app/src/components/self-assessment/self-assessment-notification.tsx`** - Уведомление о необходимости заполнить карту самооценки

### Профиль
- **`hr-app/src/app/candidate/profile/page.tsx`** - Страница профиля кандидата

**Основные компоненты:**
- **Секция профиля** (`CandidateProfileSection`):
  - Загрузка аватара (drag-and-drop) через `AvatarUpload`
  - Редактирование персональных данных через `InlineEditField`:
    - ФИО (inline-редактирование)
    - Email (с валидацией и подтверждением)
    - Телефон (с валидацией и подтверждением)
    - Местоположение
    - О себе (биография, до 1000 символов)
  - Кнопка "Редактировать" с режимом просмотра/редактирования
  - Валидация полей в реальном времени
  - Сохранение изменений с откатом при ошибке

**Стили и взаимодействия:**
- Использование компонентов: CandidateProfileSection, AvatarUpload, InlineEditField
- Обработка загрузки аватара через handleAvatarUpload
- Верификация email и телефона через handleEmailVerification и handlePhoneVerification
- Состояния загрузки (isLoading) с отображением скелетона

### Настройки
- **`hr-app/src/app/candidate/settings/page.tsx`** - Страница настроек с вкладками

**Структура настроек (Tabs):**

1. **Вкладка "Безопасность"** (default)
   - `PasswordSettings` - Изменение пароля:
     - Валидация силы пароля (минимум 8 символов, буквы верхнего/нижнего регистра, цифры)
     - Показ/скрытие паролей
     - Проверка совпадения паролей
     - Визуальная обратная связь при валидации
   - `TwoFactorAuth` - Двухфакторная аутентификация:
     - Генерация QR-кода для настройки
     - Отображение секретного ключа
     - Верификация кода при включении/выключении
     - Статусы: включено/выключено/настройка

3. **Вкладка "Уведомления"** - `NotificationSettings`
   - Email уведомления:
     - Новые совпадения
     - Приглашения
     - Сообщения
     - Обновления системы
   - Push уведомления:
     - Новые совпадения
     - Приглашения
     - Сообщения
   - Автосохранение изменений

4. **Вкладка "Общие"** - `GeneralSettings`
   - Выбор языка интерфейса (Русский, English, Қазақша)
   - Видимость профиля (публичный/скрытый)
   - Автосохранение с перезагрузкой при смене языка

**Компоненты настроек:**
- **`hr-app/src/components/settings/avatar-upload.tsx`** - Компонент загрузки аватара с drag-and-drop
- **`hr-app/src/components/settings/inline-edit-field.tsx`** - Компонент inline-редактирования полей
- **`hr-app/src/components/settings/candidate-profile-section.tsx`** - Секция профиля кандидата (используется в `/candidate/profile`)
- **`hr-app/src/components/settings/password-settings.tsx`** - Настройки изменения пароля
- **`hr-app/src/components/settings/two-factor-auth.tsx`** - Двухфакторная аутентификация
- **`hr-app/src/components/settings/notification-settings.tsx`** - Настройки уведомлений
- **`hr-app/src/components/settings/general-settings.tsx`** - Общие настройки

**Примечание:** Вкладка "Профиль" удалена из настроек и перенесена в отдельный раздел навигации "Мой профиль" (`/candidate/profile`)

### Компоненты

#### `hr-app/src/components/matching/match-card.tsx` - Карточка совпадения

**Обновлено:** Разделена логика для кандидата и работодателя с разными кнопками и действиями.

**Для кандидата:**
- Кнопки:
  - **"Откликнуться"** (ThumbsUp icon, green) - выразить интерес к вакансии
  - **"В избранное"** (Heart icon, outline) - сохранить вакансию в избранное
  - **"Подробнее"** (ghost) - переход на детальную страницу
- При отклике показывается Badge "Откликнулся" (green)
- Удалена кнопка "Отклонить"
- Обработка добавления в избранное с toast-уведомлением

**Для работодателя:**
- Кнопки:
  - **"Пригласить"** (Mail icon) - отправка приглашения на собеседование
  - **"Отозвать приглашение"** (X icon, destructive) - если приглашение отправлено
  - **"Отправить карту самооценки"** (FileText icon) - если интерес выражен, но карта не отправлена
  - **"Отозвать карту самооценки"** (X icon, destructive) - если карта отправлена, но не заполнена
  - **"Подробнее"** (ghost) - переход на детальную страницу
- Кнопки "Отклонить" и "Интересно" для управления интересом

**Стили и взаимодействия:**
- Условный рендеринг кнопок в зависимости от userType
- Hover-эффекты на карточке (hover:border-primary)
- Toast-уведомления при действиях
- Использование компонентов: Card, CardContent, Button, Badge, ScoreRing, Link, Dialog, AlertDialog

---

## 🏢 5. ЛИЧНЫЙ КАБИНЕТ РАБОТОДАТЕЛЯ

### Дашборд
- **`hr-app/src/app/employer/dashboard/page.tsx`** - Главная страница кабинета (статистика, вакансии, кандидаты)

**Основные компоненты:**
- **Карточки статистики** с выровненными цифрами (tabular-nums) и иконками в правом верхнем углу:
  - **АКТИВНЫЕ ВАКАНСИИ** (Briefcase icon) - количество открытых вакансий, ссылка на список вакансий
  - **НОВЫЕ СОВПАДЕНИЯ** (Users icon) - количество новых кандидатов за неделю, тренд изменения, ссылка на совпадения
  - **ПРОСМОТРЫ** (ExternalLink icon) - количество просмотров резюме за неделю, процент откликов, **ссылка на Аналитику** (`/employer/analytics`)
  - **КОНВЕРСИЯ** (BarChart icon) - процент от приглашения к принятию, целевой показатель, ссылка на рекомендации
- **Приоритетная очередь кандидатов:**
  - 🎯 **Кандидаты готовые к собеседованию** (карта самооценки заполнена) - зеленая карточка с кнопкой "Пригласить на собеседование"
  - ⏳ **Кандидаты, ждущие заполнения карты** (карта отправлена, но не заполнена) - желтая карточка с кнопками "Напомнить" и "Отозвать карту"
- **Секция "Мои вакансии"**:
  - Список последних вакансий с количеством совпадений
  - **Лента подходящих кандидатов** в каждой карточке вакансии:
    - Показываются первые 2 кандидата
    - Отображается имя кандидата, оценка, статус (Приглашен/Вопросы отправлены/Готов к собеседованию)
    - Цветовое кодирование статусов (синий/желтый/зеленый)
    - Кнопка "Подробнее" для перехода к полному списку
- **Секция "Подходящие кандидаты"** - топ-3 кандидата с высокой оценкой
- **Быстрые действия** - кнопки для создания вакансии и просмотра совпадений
- **Полезные подсказки** (HelpfulHint) - для новых работодателей

**Стили и взаимодействия:**
- Адаптивная сетка карточек статистики (md:grid-cols-2 lg:grid-cols-4)
- Адаптивная сетка вакансий (md:grid-cols-2 lg:grid-cols-3)
- Цветовое кодирование статусов кандидатов
- Отображение прогресса заполнения карт самооценки
- Интерактивные карточки с hover-эффектами
- Skeleton loading состояния
- Использование компонентов: Card, CardHeader, CardTitle, CardContent, Button, Badge, Link, ScoreRing

### Вакансии
- **`hr-app/src/app/employer/vacancies/page.tsx`** - Список вакансий

**Основные компоненты:**
- Список вакансий с информацией:
  - Название вакансии
  - Статус (Активна/Неактивна) с Badge
  - Местоположение и тип занятости
  - Описание (description) с line-clamp-2
  - Дата обновления с Clock icon
- Кнопка "Создать вакансию" в шапке
- Empty state при отсутствии вакансий

**Стили и взаимодействия:**
- Карточки вакансий с hover-эффектами (hover:border-primary)
- Адаптивная сетка (space-y-4)
- Использование компонентов: Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge, Skeleton

- **`hr-app/src/app/employer/vacancies/new/page.tsx`** - Создание вакансии (многошаговая форма)
- **`hr-app/src/app/employer/vacancies/[id]/page.tsx`** - Детальный просмотр вакансии

**Основные компоненты:**
- **Заголовок** с названием вакансии, статусом и кнопками редактирования/удаления
- **Описание вакансии** - полный текст
- **Детали вакансии** (местоположение, тип занятости, зарплата, количество кандидатов)
- **Требования** - список требований с категориями, минимальным уровнем, важностью
- **Подходящие кандидаты** - лента всех подходящих кандидатов:
  - Имя кандидата
  - Оценка совпадения
  - Статус (Приглашен/Вопросы отправлены/Готов к собеседованию) с цветовым кодированием
  - Навыки кандидата (Badges)
  - Кнопка "Подробнее" для перехода к детальной странице кандидата
  - Кнопка "Все кандидаты" для перехода к полному списку с фильтром по вакансии

**Стили и взаимодействия:**
- Адаптивная сетка (md:grid-cols-2)
- Карточки кандидатов с hover-эффектами
- Цветовое кодирование статусов (синий/желтый/зеленый)
- Использование компонентов: Card, CardHeader, CardTitle, CardContent, Button, Badge, Link, Users icon

### Формы вакансий

#### `hr-app/src/components/forms/vacancy/requirements-form.tsx` - Форма требований

```tsx
'use client'

import { useFieldArray, useFormContext } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Trash2, Plus } from 'lucide-react'
import { VacancyFormValues } from '@/types/vacancy'
import {
  REQUIREMENT_CATEGORIES,
  IMPORTANCE_LEVELS,
  MINIMUM_LEVELS,
} from '@/types/vacancy'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function RequirementsForm() {
  const { control } = useFormContext<VacancyFormValues>()
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'requirements',
  })

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-xl">Требования к кандидату</CardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          Для каждого требования укажите нормативную оценку значимости от 1 до 4. 
          Эта оценка влияет на итоговый расчет соответствия кандидата вакансии.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="space-y-4 rounded-md border p-4 relative"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(index)}
              className="absolute right-2 top-2 h-8 w-8 text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`requirements.${index}.category`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Категория требования</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите категорию" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {REQUIREMENT_CATEGORIES.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`requirements.${index}.name`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Название</FormLabel>
                    <FormControl>
                      <Input placeholder="JavaScript" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`requirements.${index}.importance`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Нормативная оценка значимости (1-4)</FormLabel>
                    <Select 
                      onValueChange={(value) => field.onChange(parseInt(value))} 
                      defaultValue={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите значимость требования" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {IMPORTANCE_LEVELS.map((level) => (
                          <SelectItem key={level.value} value={level.value.toString()}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription className="text-xs text-muted-foreground">
                      Установите, насколько значимо это требование для вакансии (1 - низкая, 4 - критическая)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`requirements.${index}.minimumLevel`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Минимальный уровень</FormLabel>
                    <Select 
                      onValueChange={(value) => field.onChange(parseInt(value))} 
                      defaultValue={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите минимальный уровень" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {MINIMUM_LEVELS.map((level) => (
                          <SelectItem key={level.value} value={level.value.toString()}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name={`requirements.${index}.isRequired`}
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) => {
                        field.onChange(checked)
                      }}
                    />
                  </FormControl>
                  <FormLabel className="font-normal">
                    Обязательное требование
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          className="w-full flex items-center"
          onClick={() => {
            append({
              category: 'hardSkill',
              name: '',
              importance: 2,
              minimumLevel: 2,
              isRequired: true,
            })
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Добавить требование
        </Button>
      </CardContent>
    </Card>
  )
}
```

### Мой пул кандидатов
- **`hr-app/src/app/employer/candidates/page.tsx`** - Страница "Мой пул кандидатов"

**Основные компоненты:**
- **Заголовок:** "Мой пул кандидатов" с описанием "Кандидаты, с которыми вы ведете работу"
- **Фильтры по статусам:**
  - Все
  - Приглашены
  - Вопросы отправлены
  - Готовы к собеседованию
  - В закладках
- **Карточки кандидатов** с информацией:
  - Имя и фамилия кандидата
  - Название вакансии, к которой подходит
  - Оценка совпадения
  - **Статус** с цветовым кодированием:
    - **Приглашен на собеседование** (синий Badge, Mail icon) - с датой отправки приглашения
    - **Направлены вопросы для самооценки** (желтый Badge, FileText icon) - с датой отправки вопросов
    - **Готов к собеседованию** (зеленый Badge, CheckCircle2 icon) - когда карта заполнена
    - **В закладках** (фиолетовый Badge, Bookmark icon) - сохранен для будущей работы
  - Описание статуса с датами
  - Навыки кандидата (Badges)
  - Кнопка "Подробнее" для перехода к детальной странице
  - Кнопка "Назначить собеседование" для кандидатов со статусом "Готов к собеседованию"

**Стили и взаимодействия:**
- Фильтрация кандидатов по статусам через кнопки-фильтры
- Цветовое кодирование статусов (синий/желтый/зеленый/фиолетовый)
- Карточки с hover-эффектами (hover:border-primary)
- Empty state при отсутствии кандидатов с выбранным фильтром
- Использование компонентов: Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge, Users icon

- **`hr-app/src/app/employer/candidates/[id]/page.tsx`** - Детальный просмотр кандидата

### Топ совпадений
- **`hr-app/src/app/employer/matches/page.tsx`** - Список совпадений (фильтры, поиск, кнопки отправки карты самооценки и отзыва)

**Основные компоненты:**
- **Заголовок:** "Подходящие кандидаты" с описанием "Кандидаты с оценкой совпадения 3 балла и выше"
- **Фильтры и поиск:**
  - Поиск по имени, навыкам, опыту
  - Фильтр по вакансии (выбор из списка вакансий)
  - Фильтр по минимальной оценке (Все 3+, От 3.5, От 3.8)
  - Фильтр по статусу (Все статусы, Карта заполнена, Карта отправлена, Без карты, Приглашено)
  - Сортировка (по оценке, по заполнению карты, недавно активные)
- **Карточки кандидатов:**
  - **Заголовок карточки** с именем и фамилией кандидата:
    - Аватар (круглый, Users icon)
    - Имя и фамилия (font-semibold text-lg)
    - **Информация о вакансии:** "Подходит к вакансии: [Название вакансии]"
  - **MatchCard** с детальной информацией о совпадении
  - Кнопки управления (для работодателя): Пригласить, Отправить карту самооценки, Отозвать и т.д.

**Стили и взаимодействия:**
- Обертка карточки с border и padding для группировки заголовка и MatchCard
- Адаптивная сетка фильтров (flex-wrap)
- Использование компонентов: Input, Select, Button, MatchCard, Users icon, Filter icon, Search icon

- **`hr-app/src/app/employer/matches/[id]/page.tsx`** - Детальный просмотр совпадения (управление картой самооценки и приглашениями)

### Формы карты самооценки
- **`hr-app/src/components/forms/vacancy/self-assessment-form.tsx`** - Форма создания шаблона карты самооценки при создании вакансии
- **`hr-app/src/components/forms/self-assessment/create-self-assessment-form.tsx`** - Форма создания карты самооценки (устаревшая, заменена на шаблон в вакансии)

### Аналитика
- **`hr-app/src/app/employer/analytics/page.tsx`** - Страница аналитики по вакансиям

**Основные компоненты:**
- **Заголовок:** "Аналитика" с описанием "Статистика и аналитика по вакансиям"
- **Карточка "Наибольший интерес":**
  - Выделенная карточка с border-primary/20 и bg-primary/5
  - Вакансия с самым высоким показателем интереса (interestScore)
  - Отображение: название, процент интереса, количество просмотров, количество кандидатов
  - **Сильные стороны** (зеленые галочки) - что делает вакансию привлекательной
  - **Слабые стороны** (красные крестики) - что можно улучшить
- **Карточки аналитики по каждой вакансии:**
  - Название вакансии
  - **Просмотры:**
    - Количество просмотров
    - Тренд изменения (TrendingUp/TrendingDown) с процентом и цветовым кодированием (зеленый/красный)
  - **Кандидатов:**
    - Количество кандидатов
    - Тренд изменения с процентом
  - **Конкурентность:**
    - Процент конкурентности (Badge outline)
  - **Сравнение с аналогичными вакансиями:**
    - Текст: "Просматривают на X% чаще/реже, чем аналогичные вакансии"
  - **Слабые позиции:**
    - Список слабых сторон вакансии (красные маркеры)

**Стили и взаимодействия:**
- Адаптивная сетка карточек (md:grid-cols-2 lg:grid-cols-3)
- Цветовое кодирование трендов (зеленый для роста, красный для падения)
- Выделение топ-вакансии через border и background
- Использование компонентов: Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Target icon, TrendingUp/TrendingDown icons, Eye icon, Users icon, BarChart icon

### Профиль компании
- **`hr-app/src/app/employer/profile/page.tsx`** - Страница профиля компании

**Основные компоненты:**
- **Секция профиля** (`EmployerProfileSection`):
  - Загрузка логотипа компании (drag-and-drop) через `AvatarUpload`
  - Редактирование информации о компании через `InlineEditField`:
    - Название компании (inline-редактирование)
    - Контактное лицо (ФИО)
    - Email (с валидацией и подтверждением)
    - Телефон (с валидацией и подтверждением)
    - Веб-сайт (с валидацией URL)
    - Отрасль
    - Размер компании
    - Описание компании (до 2000 символов)
  - Кнопка "Редактировать" с режимом просмотра/редактирования
  - Валидация полей в реальном времени
  - Сохранение изменений с откатом при ошибке

**Стили и взаимодействия:**
- Использование компонентов: EmployerProfileSection, AvatarUpload, InlineEditField
- Обработка загрузки логотипа через handleLogoUpload
- Верификация email и телефона через handleEmailVerification и handlePhoneVerification
- Состояния загрузки (isLoading) с отображением скелетона

### Настройки
- **`hr-app/src/app/employer/settings/page.tsx`** - Страница настроек с вкладками

**Структура настроек (Tabs):**

1. **Вкладка "Безопасность"** (default)
   - `PasswordSettings` - Изменение пароля:
     - Валидация силы пароля (минимум 8 символов, буквы верхнего/нижнего регистра, цифры)
     - Показ/скрытие паролей
     - Проверка совпадения паролей
     - Визуальная обратная связь при валидации
   - `TwoFactorAuth` - Двухфакторная аутентификация:
     - Генерация QR-кода для настройки
     - Отображение секретного ключа
     - Верификация кода при включении/выключении
     - Статусы: включено/выключено/настройка

3. **Вкладка "Уведомления"** - `NotificationSettings`
   - Email уведомления (адаптированы под работодателя):
     - Новые совпадения (новые кандидаты)
     - Приглашения (отклики на вакансии)
     - Сообщения
     - Обновления системы
   - Push уведомления:
     - Новые совпадения
     - Приглашения
     - Сообщения
   - Автосохранение изменений

4. **Вкладка "Общие"** - `GeneralSettings`
   - Выбор языка интерфейса (Русский, English, Қазақша)
   - Видимость профиля компании (публичный/скрытый)
   - Автосохранение с перезагрузкой при смене языка

**Компоненты настроек:**
- **`hr-app/src/components/settings/avatar-upload.tsx`** - Компонент загрузки логотипа с drag-and-drop
- **`hr-app/src/components/settings/inline-edit-field.tsx`** - Компонент inline-редактирования полей
- **`hr-app/src/components/settings/employer-profile-section.tsx`** - Секция профиля компании (используется в `/employer/profile`)
- **`hr-app/src/components/settings/password-settings.tsx`** - Настройки изменения пароля
- **`hr-app/src/components/settings/two-factor-auth.tsx`** - Двухфакторная аутентификация
- **`hr-app/src/components/settings/notification-settings.tsx`** - Настройки уведомлений
- **`hr-app/src/components/settings/general-settings.tsx`** - Общие настройки

**Примечание:** Вкладка "Профиль" удалена из настроек и перенесена в отдельный раздел навигации "Профиль компании" (`/employer/profile`)

---

## 🎯 6. КЛЮЧЕВЫЕ UX ПОТОКИ ДЛЯ ОЦЕНКИ

### Поток 1: Создание резюме
1. `hr-app/src/app/candidate/resumes/new/page.tsx`
2. `hr-app/src/components/forms/resume/experience-form.tsx`
3. `hr-app/src/components/forms/resume/education-form.tsx`
4. `hr-app/src/components/forms/resume/skills-form.tsx`

**Вопросы для дизайнера:**
- Удобство многошаговой формы
- Визуальная обратная связь
- Обработка ошибок
- Прогресс заполнения

### Поток 2: Создание вакансии
1. `hr-app/src/app/employer/vacancies/new/page.tsx`
2. `hr-app/src/components/forms/vacancy/requirements-form.tsx`

**Вопросы для дизайнера:**
- Понятность системы требований
- Визуализация важности критериев
- Удобство добавления/удаления требований

### Поток 3: Просмотр совпадений
**Кандидат:**
1. `hr-app/src/app/candidate/matches/page.tsx` - Список подходящих вакансий
2. `hr-app/src/app/candidate/matches/[id]/page.tsx` - Детальный просмотр вакансии
3. `hr-app/src/components/matching/match-card.tsx` - Карточка вакансии

**Работодатель:**
1. `hr-app/src/app/employer/matches/page.tsx` - Список подходящих кандидатов
2. `hr-app/src/app/employer/matches/[id]/page.tsx` - Детальный просмотр кандидата
3. `hr-app/src/components/matching/match-card.tsx` - Карточка кандидата

**Вопросы для дизайнера:**
- Визуализация оценки совпадения (проценты для кандидата, баллы для работодателя)
- Удобство фильтрации
- Информативность карточек
- Призывы к действию (разные для кандидата и работодателя)
- Расположение кнопок отправки карты самооценки и отзыва (только для работодателя)
- Адаптация обращений для кандидата (личные местоимения)
- Отображение имени и фамилии кандидата в карточках для работодателя

### Поток 4: Карта самооценки кандидата
1. `hr-app/src/app/employer/vacancies/new/page.tsx` - Создание шаблона карты самооценки при создании вакансии
2. `hr-app/src/components/forms/vacancy/self-assessment-form.tsx` - Форма шаблона
3. `hr-app/src/app/employer/matches/page.tsx` - Отправка карты самооценки кандидату
4. `hr-app/src/app/candidate/invitations/page.tsx` - Уведомление о необходимости заполнить карту
5. `hr-app/src/app/candidate/self-assessment/[id]/page.tsx` - Заполнение карты самооценки (формат "Да/Нет")
6. `hr-app/src/components/forms/self-assessment/complete-self-assessment-form.tsx` - Форма заполнения

**Вопросы для дизайнера:**
- Удобство создания шаблона карты самооценки в форме вакансии
- Понятность процесса отправки карты кандидату
- Визуализация уведомлений о необходимости заполнить карту
- Удобство формы заполнения (чекбоксы "Да/Нет")
- Отображение ответов кандидата в карточках приглашений (цветовое кодирование: зеленый для "Да", синий для "Нет")
- Расположение ответов в правом конце карточки с увеличенным шрифтом

### Поток 5: Управление приглашениями и картами самооценки
1. `hr-app/src/app/employer/matches/page.tsx` - Отзыв приглашений и карт из списка
2. `hr-app/src/app/employer/matches/[id]/page.tsx` - Отзыв с детальной страницы
3. `hr-app/src/components/matching/match-card.tsx` - Быстрые действия из карточек

**Вопросы для дизайнера:**
- Визуальное различие между кнопками отправки и отзыва
- Понятность состояния (отправлено/можно отозвать)
- Обратная связь при отзыве
- Предупреждения перед отзывом (опционально)

### Поток 6: Настройки профиля и аккаунта
**Кандидат:**
1. `hr-app/src/app/candidate/profile/page.tsx` - Страница профиля (отдельный раздел навигации)
2. `hr-app/src/components/settings/candidate-profile-section.tsx` - Редактирование профиля
3. `hr-app/src/components/settings/avatar-upload.tsx` - Загрузка аватара (drag-and-drop)
4. `hr-app/src/components/settings/inline-edit-field.tsx` - Inline-редактирование полей
5. `hr-app/src/app/candidate/settings/page.tsx` - Страница настроек (Безопасность, Уведомления, Общие)
6. `hr-app/src/components/settings/password-settings.tsx` - Изменение пароля
7. `hr-app/src/components/settings/two-factor-auth.tsx` - Настройка 2FA
8. `hr-app/src/components/settings/notification-settings.tsx` - Настройки уведомлений
9. `hr-app/src/components/settings/general-settings.tsx` - Общие настройки

**Работодатель:**
1. `hr-app/src/app/employer/profile/page.tsx` - Страница профиля компании (отдельный раздел навигации)
2. `hr-app/src/components/settings/employer-profile-section.tsx` - Редактирование профиля компании
3. `hr-app/src/components/settings/avatar-upload.tsx` - Загрузка логотипа (drag-and-drop)
4. `hr-app/src/components/settings/inline-edit-field.tsx` - Inline-редактирование полей
5. `hr-app/src/app/employer/settings/page.tsx` - Страница настроек (Безопасность, Уведомления, Общие)
6. Все компоненты настроек (аналогично кандидату)

**Вопросы для дизайнера:**
- Удобство inline-редактирования полей
- Визуальная обратная связь при drag-and-drop загрузке аватара/логотипа
- Понятность процесса валидации (as-you-type)
- Удобство настройки 2FA (QR-код, секретный ключ)
- Визуализация настроек уведомлений (переключатели)
- Понятность процесса подтверждения email/телефона
- Переключение между режимами просмотра/редактирования
- Обработка ошибок и состояния сохранения

---

## 📱 7. АДАПТИВНОСТЬ И МОБИЛЬНАЯ ВЕРСИЯ

### Компоненты для проверки
- Все компоненты в `hr-app/src/components/` используют Tailwind responsive классы
- Особое внимание на:
  - `hr-app/src/components/dashboard/sidebar.tsx` - мобильное меню
  - `hr-app/src/components/dashboard/layout.tsx` - адаптивный layout с сайдбаром
  - `hr-app/src/components/dashboard/header.tsx` - адаптивная шапка с пользователем
  - `hr-app/src/components/dashboard/mobile-nav.tsx` - мобильная навигация
  - `hr-app/src/components/layout/Header.tsx` - мобильная навигация
  - Формы создания резюме/вакансий - адаптивность полей
  - Компоненты настроек (`hr-app/src/components/settings/`) - адаптивность форм редактирования, drag-and-drop на мобильных устройствах
  - Карточки статистики в дашбордах - адаптивная сетка (md:grid-cols-2 lg:grid-cols-4)

---

## 🎨 8. ВИЗУАЛЬНЫЕ ЭЛЕМЕНТЫ

### Карточки статистики
- **Выровненные цифры:** Использование класса `tabular-nums` для ровного отображения чисел
- **Расположение иконок:** Иконки в правом верхнем углу карточек (absolute top-4 right-4)
- **Центрирование названий:** Названия карточек центрированы (text-center) для кандидата
- **Hover-эффекты:** Интерактивные карточки с hover:border-primary и hover:text-primary
- **Адаптивная сетка:** md:grid-cols-2 lg:grid-cols-4 для работодателя, md:grid-cols-2 для кандидата

### Визуализация оценок
- **ScoreRing компонент:** Круговая визуализация процента совпадения
  - Для кандидата: отображается только процент (без баллов)
  - Для работодателя: отображается процент, в tooltip - баллы
  - Размеры: sm (40px), md (64px), lg (80px)
  - Адаптивные размеры шрифта для вписывания процентов
- **Цветовое кодирование:** 
  - 90-100% (зеленый) - Отлично подходит
  - 80-89% (зеленый) - Хорошо подходит
  - 70-79% (желтый) - Подходит
  - 60-69% (оранжевый) - Возможно подходит
  - <60% (красный) - Не подходит

### Статусы кандидатов (для работодателя)
- **Приглашен на собеседование:** Синий Badge (bg-blue-500/10, text-blue-700)
- **Направлены вопросы для самооценки:** Желтый Badge (bg-amber-500/10, text-amber-700)
- **Готов к собеседованию:** Зеленый Badge (bg-green-500/10, text-green-700)
- **В закладках:** Фиолетовый Badge (bg-purple-500/10, text-purple-700)

### Цветовая схема
- **Primary (синий):** `hsl(217 91% 35%)` - профессиональный, доверительный
- **Accent (оранжевый):** `hsl(14 90% 58%)` - призывы к действию, акценты
- Градиенты используются в Hero секции

### Типографика
- Шрифт: Inter
- Размеры заголовков определены в `globals.css`
- Иерархия: h1-h6 с адаптивными размерами

### Компоненты с особым вниманием
- **Карточки совпадений** - визуализация оценки (проценты для кандидата, баллы для работодателя), разные кнопки для разных ролей
- **Карточки приглашений** - отображение ответов кандидата "Да/Нет" (цветовое кодирование, правый край карточки)
- **Карточки статистики** - выровненные цифры (tabular-nums), иконки в правом верхнем углу, центрированные названия
- **Лента кандидатов в вакансиях** - отображение статусов с цветовым кодированием, компактный формат
- **Аналитика вакансий** - тренды с цветовым кодированием (зеленый/красный), выделение топ-вакансии
- **Формы карты самооценки** - простота заполнения (чекбоксы), визуальная обратная связь
- **Формы** - валидация, состояния полей
- **Навигация** - понятность, доступность
- **Кнопки отзыва** - визуальное отличие (красный цвет), понятность действия
- **Настройки профиля:**
  - **Загрузка аватара/логотипа** (drag-and-drop) - визуальная обратная связь при перетаскивании, превью, валидация файлов
  - **Inline-редактирование** - плавный переход между режимами просмотра/редактирования, валидация as-you-type
  - **Настройка 2FA** - отображение QR-кода и секретного ключа, процесс верификации
  - **Настройки уведомлений** - интуитивные переключатели с описаниями, автосохранение
  - **Вкладки настроек** - организация настроек по категориям (Безопасность, Уведомления, Общие) - Профиль вынесен в отдельный раздел

---

## 🔍 9. ЧТО ОСОБЕННО ВАЖНО ПРОВЕРИТЬ

### Доступность (Accessibility)
- Контрастность цветов
- Размеры кликабельных элементов
- Навигация с клавиатуры
- Screen reader совместимость

### Производительность восприятия
- Время загрузки (skeleton loaders)
- Анимации и переходы
- Обратная связь при действиях

### Информационная архитектура
- Логичность навигации
- Группировка информации
- Визуальная иерархия

### Микро-взаимодействия
- Hover эффекты
- Состояния кнопок (loading, disabled, active)
- Toast уведомления
- Переходы между страницами

---

## 📝 10. ДОПОЛНИТЕЛЬНАЯ ИНФОРМАЦИЯ

### Технологии
- **Framework:** Next.js 16
- **Styling:** Tailwind CSS
- **Components:** Shadcn/ui (Radix UI)
- **Forms:** React Hook Form + Zod

### Структура проекта
```
hr-app/
├── src/
│   ├── app/              # Страницы (Next.js App Router)
│   ├── components/        # React компоненты
│   │   ├── ui/           # Базовые UI компоненты
│   │   ├── forms/         # Формы
│   │   ├── dashboard/     # Компоненты кабинетов
│   │   │   ├── layout.tsx    # Layout с сайдбаром
│   │   │   ├── sidebar.tsx   # Боковое меню навигации
│   │   │   ├── header.tsx    # Шапка с пользователем
│   │   │   └── mobile-nav.tsx # Мобильная навигация
│   │   ├── settings/      # Компоненты настроек
│   │   │   ├── avatar-upload.tsx              # Загрузка аватара/логотипа (drag-and-drop)
│   │   │   ├── inline-edit-field.tsx          # Inline-редактирование полей
│   │   │   ├── candidate-profile-section.tsx  # Секция профиля кандидата
│   │   │   ├── employer-profile-section.tsx   # Секция профиля работодателя
│   │   │   ├── password-settings.tsx          # Изменение пароля
│   │   │   ├── two-factor-auth.tsx            # Двухфакторная аутентификация
│   │   │   ├── notification-settings.tsx      # Настройки уведомлений
│   │   │   ├── general-settings.tsx           # Общие настройки
│   │   │   └── README.md                      # Документация компонентов настроек
│   │   └── home/          # Компоненты главной страницы
│   ├── types/             # TypeScript типы
│   └── lib/               # Утилиты
```

---

## ✅ Чек-лист для дизайнера

- [ ] Просмотреть главную страницу и landing компоненты
- [ ] Оценить процесс регистрации/входа
- [ ] Проверить UX создания резюме (многошаговая форма)
- [ ] Проверить UX создания вакансии (включая шаблон карты самооценки)
- [ ] Оценить визуализацию совпадений и оценок
- [ ] Проверить UX процесса карты самооценки:
  - [ ] Создание шаблона в форме вакансии
  - [ ] Отправка карты кандидату из списка совпадений
  - [ ] Уведомления кандидата о необходимости заполнить карту
  - [ ] Форма заполнения карты (чекбоксы "Да/Нет")
  - [ ] Отображение ответов в карточках приглашений
- [ ] Проверить UX отзыва приглашений и карт самооценки:
  - [ ] Визуальное отличие кнопок отзыва
  - [ ] Понятность состояния (можно ли отозвать)
  - [ ] Обратная связь при отзыве
- [ ] Проверить адаптивность на мобильных устройствах
- [ ] Оценить цветовую схему и контрастность (особенно для ответов "Да/Нет")
- [ ] Проверить типографику и читаемость
- [ ] Оценить навигацию и информационную архитектуру
- [ ] Проверить микро-взаимодействия и обратную связь

---

## 💡 Рекомендации по формату ревью

1. **Скриншоты/видео:** Сделать скриншоты ключевых страниц или записать видео прохождения основных потоков
2. **Интерактивный прототип:** Если возможно, запустить dev сервер для интерактивного тестирования
3. **Figma/дизайн-макеты:** Если есть, сравнить с текущей реализацией
4. **Чек-лист:** Использовать чек-лист выше для структурированной оценки

---

**Дата создания:** 2024
**Последнее обновление:** 2024
**Версия приложения:** 1.1

## 🆕 Последние обновления (v1.1)

### Новые функции
1. **Карта самооценки кандидата**
   - Создание шаблона при создании вакансии
   - Отправка карты кандидату из списка совпадений
   - Заполнение карты кандидатом (формат "Да/Нет")
   - Отображение ответов в карточках приглашений с цветовым кодированием

2. **Управление приглашениями и картами**
   - Отзыв отправленных приглашений на собеседование
   - Отзыв отправленных карт самооценки
   - Кнопки управления в карточках совпадений и на детальных страницах

3. **Улучшения отображения**
   - Ответы кандидата "Да/Нет" в правом конце карточки
   - Увеличенный шрифт для ответов
   - Цветовое кодирование: зеленый для "Да", синий для "Нет"

