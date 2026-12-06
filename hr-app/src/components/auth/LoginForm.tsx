'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import * as z from 'zod'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { apiClient, getApiErrorMessage } from '@/lib/api-client'
import { signInToDemo } from '@/lib/test-auth'
import { useState } from 'react'
import { useAuthStore } from '@/store/auth'

const loginSchema = z.object({
  email: z.email('Введите корректный email'),
  password: z.string().min(6, 'Введите пароль из 6 или более символов'),
})

type LoginFormValues = z.infer<typeof loginSchema>
type Role = 'candidate' | 'employer'

const roles = {
  candidate: {
    label: 'Кандидат',
    title: 'Вход для кандидата',
    description: 'Подходящие вакансии, оценки и приглашения на собеседование.',
  },
  employer: {
    label: 'Работодатель',
    title: 'Вход для работодателя',
    description: 'Ваши вакансии, совпадения и приглашения кандидатам.',
  },
} satisfies Record<Role, { label: string; title: string; description: string }>

export function LoginForm({ role }: { role: Role }) {
  const router = useRouter()
  const { toast } = useToast()
  const setUser = useAuthStore((state) => state.setUser)
  const { title, description } = roles[role]
  const demoEnabled = process.env.NEXT_PUBLIC_ENABLE_DEMO === 'true'
  const [demoPending, setDemoPending] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  async function signIn(values: LoginFormValues) {
    try {
      const { data } = await apiClient.post('/auth/login', values)
      const { token, refreshToken, user } = data.data
      const userType = user.userType.toLowerCase()
      localStorage.setItem('token', token)
      sessionStorage.setItem('refreshToken', refreshToken)
      setUser({ ...user, userType })
      toast({ title: 'Успешный вход' })
      router.push(`/${userType}/dashboard`)
    } catch (error) {
      setError('root', { message: getApiErrorMessage(error, 'Не удалось войти. Попробуйте ещё раз.') })
    }
  }

  async function enterDemo() {
    setDemoPending(true)
    try {
      if (!await signInToDemo(role)) throw new Error('Demo sign-in failed')
      router.push(`/${role}/dashboard`)
    } catch {
      setError('root', { message: 'Не удалось войти в демо. Проверьте запуск API и PostgreSQL.' })
    } finally {
      setDemoPending(false)
    }
  }

  return (
    <main className="min-h-svh bg-muted/40 px-5 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto grid w-full max-w-md gap-4">
        <Button asChild variant="link" className="w-fit px-0 text-foreground">
          <Link href="/"><ArrowLeft aria-hidden="true" /> На главную</Link>
        </Button>

        <Card className="gap-0 rounded-2xl p-5 shadow-none sm:p-8">
          <nav aria-label="Роль для входа" className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            {(['candidate', 'employer'] as const).map((option) => (
              <Link
                key={option}
                href={`/auth/${option}/login`}
                aria-current={role === option ? 'page' : undefined}
                className="grid min-h-11 place-items-center rounded-md px-2 text-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-card aria-[current=page]:text-card-foreground"
              >
                {roles[option].label}
              </Link>
            ))}
          </nav>

          <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>

          <form className="mt-6 grid gap-4" noValidate onSubmit={handleSubmit(signIn)}>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                className="min-h-11"
                {...register('email')}
                disabled={isSubmitting || demoPending}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email && <p id="email-error" className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Пароль</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                className="min-h-11"
                {...register('password')}
                disabled={isSubmitting || demoPending}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              {errors.password && <p id="password-error" className="text-sm text-destructive">{errors.password.message}</p>}
            </div>

            {errors.root?.message && (
              <p role="alert" className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive">
                {errors.root.message}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || demoPending}>
              {isSubmitting ? 'Входим…' : 'Войти'}
            </Button>
          </form>

          {demoEnabled && (
            <Button
              type="button"
              variant="outline"
              className="mt-3 w-full"
              disabled={isSubmitting || demoPending}
              onClick={enterDemo}
            >
              {demoPending ? 'Входим…' : 'Войти в демо'}
            </Button>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-2 border-t border-border pt-2 text-sm text-muted-foreground">
            <span>Нет аккаунта?</span>
            <Button asChild variant="link" className="px-0">
              <Link href={`/auth/${role}/register`}>Зарегистрироваться</Link>
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}
