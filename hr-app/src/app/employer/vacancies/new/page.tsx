'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/components/ui/use-toast'
import { VacancyFormValues, EMPLOYMENT_TYPES, CURRENCIES } from '@/types/vacancy'
import { apiClient, getApiErrorMessage } from '@/lib/api-client'
import { RequirementsForm } from '@/components/forms/vacancy/requirements-form'
import { SelfAssessmentForm } from '@/components/forms/vacancy/self-assessment-form'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const salarySchema = z.object({
  min: z.number().min(0, 'Не может быть отрицательным'),
  max: z.number().min(0, 'Не может быть отрицательным'),
  currency: z.string().min(1, 'Выберите валюту'),
}).refine(data => data.max >= data.min, {
  message: "Максимальная зарплата должна быть больше или равна минимальной",
  path: ["max"]
})

const requirementSchema = z.object({
  category: z.string().min(1, 'Выберите категорию'),
  name: z.string().min(1, 'Обязательное поле'),
  importance: z.number().min(1).max(4),
  minimumLevel: z.number().min(1).max(4),
  isRequired: z.boolean(),
})

const selfAssessmentItemSchema = z.object({
  category: z.string().min(1, 'Категория обязательна'),
  name: z.string().min(1, 'Название обязательно'),
  description: z.string().optional(),
  normativeScore: z.number().min(1).max(4),
  order: z.number().min(1),
})

const vacancySchema = z.object({
  title: z.string().min(5, 'Минимум 5 символов').max(100, 'Максимум 100 символов'),
  description: z.string().min(50, 'Минимум 50 символов').max(5000, 'Максимум 5000 символов'),
  location: z.string().min(2, 'Обязательное поле'),
  employmentType: z.string().min(1, 'Выберите тип занятости'),
  salary: salarySchema,
  requirements: z.array(requirementSchema),
  selfAssessmentItems: z.array(selfAssessmentItemSchema).optional(),
  isActive: z.boolean(),
})

export default function NewVacancyPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<VacancyFormValues>({
    resolver: zodResolver(vacancySchema),
    defaultValues: {
      title: '',
      description: '',
      location: '',
      employmentType: 'full-time',
      salary: {
        min: 0,
        max: 0,
        currency: 'RUB',
      },
      requirements: [{
        category: 'hardSkill',
        name: '',
        importance: 2,
        minimumLevel: 2,
        isRequired: true,
      }],
      selfAssessmentItems: [],
      isActive: true,
    },
  })

  async function onSubmit(values: VacancyFormValues) {
    setIsSubmitting(true)
    try {
      await apiClient.post('/vacancies', values)
      
      toast({
        title: 'Вакансия создана',
        description: 'Ваша вакансия успешно сохранена',
      })
      
      router.push('/employer/vacancies')
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось создать вакансию'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-bold tracking-tight">Создание вакансии</h1>
          <p className="text-muted-foreground mt-2">
            Заполните информацию о вакансии и требованиях к кандидатам.
          </p>
        </DashboardPageHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Основная информация</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Название вакансии</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Например: Senior Frontend Developer" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Описание вакансии</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Подробное описание вакансии, обязанностей и условий работы" 
                          {...field} 
                          rows={6}
                        />
                      </FormControl>
                      <FormDescription>
                        Укажите ключевые обязанности, ожидания и что вы предлагаете кандидату.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Местоположение</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Например: Москва (удаленно)" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="employmentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Тип занятости</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Выберите тип занятости" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {EMPLOYMENT_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Card className="border-dashed">
                  <CardHeader>
                    <CardTitle className="text-base">Зарплата</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="salary.min"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Минимум</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="0" 
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="salary.max"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Максимум</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="0"
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="salary.currency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Валюта</FormLabel>
                            <Select 
                              onValueChange={field.onChange} 
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Выберите валюту" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {CURRENCIES.map((currency) => (
                                  <SelectItem key={currency.value} value={currency.value}>
                                    {currency.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
            
            <RequirementsForm />

            <SelfAssessmentForm />

            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Настройки публикации</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className={`${dashboardStyles.detailRow} flex items-center justify-between gap-3 p-4`}>
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Активная вакансия</FormLabel>
                        <FormDescription>
                          Ваша вакансия будет видна кандидатам и участвовать в подборе резюме
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/employer/vacancies')}
              >
                Отмена
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Сохранение...' : 'Создать вакансию'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  )
}
