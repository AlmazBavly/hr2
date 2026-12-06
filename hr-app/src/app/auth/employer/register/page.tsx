'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { ArrowLeft, Briefcase } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { apiClient, getApiErrorMessage } from '@/lib/api-client'
import { useAuthStore } from '@/store/auth'

const registerSchema = z.object({
  companyName: z.string().min(2, 'Название компании должно содержать минимум 2 символа'),
  contactName: z.string().min(2, 'Имя контактного лица должно содержать минимум 2 символа'),
  email: z.string().email('Введите корректный email адрес'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  confirmPassword: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Пароли не совпадают",
  path: ["confirmPassword"],
})

type RegisterFormValues = z.infer<typeof registerSchema>

export default function EmployerRegister() {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const setUser = useAuthStore((state) => state.setUser)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data: RegisterFormValues) {
    setIsLoading(true)
    try {
      const response = await apiClient.post('/auth/employer/register', {
        companyName: data.companyName,
        contactName: data.contactName,
        email: data.email,
        password: data.password,
      })
      
      const { token, refreshToken, user } = response.data.data
      
      // Сохранение токена и данных пользователя
      localStorage.setItem('token', token)
      sessionStorage.setItem('refreshToken', refreshToken)
      setUser({ ...user, userType: user.userType.toLowerCase() })
      
      toast({
        title: 'Регистрация успешна',
        description: 'Добро пожаловать в TalentMatch!',
        variant: 'default',
      })
      
      router.push(`/${user.userType.toLowerCase()}/dashboard`)
    } catch (error) {
      toast({
        title: 'Ошибка регистрации',
        description: getApiErrorMessage(error, 'Что-то пошло не так. Попробуйте снова.'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          На главную
        </Link>

        <Card className="p-8 shadow-xl">
          <div className="flex items-center justify-center mb-8">
            <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center">
              <Briefcase className="w-8 h-8 text-accent" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-center text-foreground mb-2">
            Регистрация работодателя
          </h1>
          <p className="text-center text-muted-foreground mb-8">
            Создайте аккаунт и найдите лучших специалистов
          </p>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="companyName">Название компании</Label>
              <Input 
                id="companyName" 
                placeholder="ООО Компания" 
                {...register('companyName')}
                disabled={isLoading}
              />
              {errors.companyName && (
                <p className="text-sm text-destructive">{errors.companyName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactName">Контактное лицо</Label>
              <Input 
                id="contactName" 
                placeholder="Петр Петров" 
                {...register('contactName')}
                disabled={isLoading}
              />
              {errors.contactName && (
                <p className="text-sm text-destructive">{errors.contactName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="hr@company.com" 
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

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
              <Input 
                id="confirmPassword" 
                type="password" 
                placeholder="••••••••" 
                {...register('confirmPassword')}
                disabled={isLoading}
              />
              {errors.confirmPassword && (
                <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-accent hover:bg-accent-dark text-accent-foreground"
              size="lg"
              disabled={isLoading}
            >
              {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Уже есть аккаунт?{' '}
              <Link
                href="/auth/employer/login"
                className="text-accent hover:text-accent-dark font-medium transition-colors"
              >
                Войти
              </Link>
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              Регистрируясь, вы соглашаетесь с нашими условиями использования и политикой конфиденциальности
            </p>
          </div>
        </Card>

        <div className="mt-6 text-center">
          <Link
            href="/auth/candidate/register"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Вы ищете работу? <span className="text-primary font-medium">Зарегистрироваться как кандидат</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
