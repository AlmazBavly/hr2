'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import { useState, useEffect } from 'react'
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
import { Checkbox } from '@/components/ui/checkbox'
import { ResumeFormValues } from '@/types/resume'
import { apiClient, getApiErrorMessage } from '@/lib/api-client'
import { ExperienceForm } from '@/components/forms/resume/experience-form'
import { EducationForm } from '@/components/forms/resume/education-form'
import { SkillsForm } from '@/components/forms/resume/skills-form'
import { ProgressIndicator, Step } from '@/components/forms/ProgressIndicator'
import { useAutoSave } from '@/hooks/useAutoSave'
import { useAuthStore } from '@/store/auth'
import { MotivationalMessage } from '@/components/forms/motivational-message'
import { HelpfulHint } from '@/components/ui/helpful-hint'
import { Save, CheckCircle2 } from 'lucide-react'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const experienceSchema = z.object({
  position: z.string().min(2, 'Обязательное поле'),
  company: z.string().min(2, 'Обязательное поле'),
  location: z.string().min(2, 'Обязательное поле'),
  startDate: z.string().min(1, 'Обязательное поле'),
  endDate: z.string(),
  isCurrent: z.boolean(),
  description: z.string().min(10, 'Минимум 10 символов'),
  achievements: z.array(z.string()),
})

const educationSchema = z.object({
  institution: z.string().min(2, 'Обязательное поле'),
  degree: z.string().min(2, 'Обязательное поле'),
  fieldOfStudy: z.string().min(2, 'Обязательное поле'),
  startDate: z.string().min(1, 'Обязательное поле'),
  endDate: z.string(),
  isCurrent: z.boolean(),
})

const skillSchema = z.object({
  name: z.string().min(1, 'Обязательное поле'),
  level: z.number().min(1).max(4),
  years: z.number().min(0),
})

const resumeSchema = z.object({
  title: z.string().min(5, 'Минимум 5 символов').max(100, 'Максимум 100 символов'),
  summary: z.string().min(50, 'Минимум 50 символов').max(2000, 'Максимум 2000 символов'),
  experiences: z.array(experienceSchema),
  educations: z.array(educationSchema),
  skills: z.array(skillSchema),
  isActive: z.boolean(),
})

export default function NewResumePage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<ResumeFormValues>({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      title: '',
      summary: '',
      experiences: [{
        position: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        description: '',
        achievements: [''],
      }],
      educations: [],
      skills: [{
        name: '',
        level: 1,
        years: 0,
      }],
      isActive: true,
    },
  })

  const formValues = form.watch()
  const userId = useAuthStore((state) => state.user?.id)

  // Auto-save функциональность
  const { restoreData, clearDraft, hasSaved } = useAutoSave({
    data: formValues,
    saveKey: userId ? `resume-draft:${userId}` : null,
    enabled: form.formState.isDirty && !isSubmitting,
  })

  // Восстановление данных при загрузке
  useEffect(() => {
    let active = true
    const loadDraft = async () => {
      const draft = await restoreData()
      if (active && draft) {
        form.reset(draft)
        toast({
          title: 'Черновик восстановлен',
          description: 'Мы восстановили ваши данные из последнего сохранения',
          duration: 4000,
        })
      }
    }
    loadDraft()
    return () => { active = false }
  }, [restoreData, form, toast])

  // Определение шагов для прогресс-индикатора
  const steps: Step[] = [
    { id: 'basic', label: 'Основная информация', completed: !!(formValues.title && formValues.summary) },
    { id: 'experience', label: 'Опыт работы', completed: formValues.experiences.some(exp => exp.position && exp.company) },
    { id: 'education', label: 'Образование (необязательно)', completed: formValues.educations.every(edu => edu.institution && edu.degree) },
    { id: 'skills', label: 'Навыки', completed: formValues.skills.some(skill => skill.name) },
  ]

  const [lastCompletedStep, setLastCompletedStep] = useState<number | null>(null)
  const [showMotivationalMessage, setShowMotivationalMessage] = useState(false)

  // Определение текущего шага и показ мотивирующих сообщений
  useEffect(() => {
    let newStep = 0
    if (!formValues.title) {
      newStep = 0
    } else if (!formValues.experiences.some(exp => exp.position)) {
      newStep = 1
    } else if (!formValues.educations.every(edu => edu.institution && edu.degree)) {
      newStep = 2
    } else {
      newStep = 3
    }

    // Показываем мотивирующее сообщение при завершении шага
    if (lastCompletedStep !== null && newStep > lastCompletedStep) {
      setShowMotivationalMessage(true)
      setTimeout(() => setShowMotivationalMessage(false), 5000)
    }

    setCurrentStep(newStep)
    setLastCompletedStep(newStep)
  }, [formValues, lastCompletedStep])

  const completedCount = steps.filter(s => s.completed).length
  const progressPercentage = (completedCount / steps.length) * 100
  const remainingSteps = steps.length - completedCount

  async function onSubmit(values: ResumeFormValues) {
    setIsSubmitting(true)
    try {
      await apiClient.post('/resumes', {
        ...values,
        experiences: values.experiences.map((experience) => ({
          ...experience,
          endDate: experience.isCurrent ? undefined : experience.endDate || undefined,
        })),
        educations: values.educations.map((education) => ({
          ...education,
          endDate: education.isCurrent ? undefined : education.endDate || undefined,
        })),
      })
      
      await clearDraft()
      toast({
        title: '✅ Резюме создано',
        description: values.isActive ? 'Ваше резюме видно работодателям' : 'Резюме сохранено без публикации',
        variant: 'success',
      })
      
      router.push('/candidate/resumes')
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось создать резюме'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <DashboardPageHeader className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Создание резюме</h1>
              <p className="text-muted-foreground mt-2">
                Заполните информацию о вашем опыте, образовании и навыках.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {hasSaved && (
                <>
                  <Save className="h-4 w-4" />
                  <span>Черновик сохранён</span>
                </>
              )}
            </div>
          </DashboardPageHeader>

          {/* Прогресс-индикатор */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <ProgressIndicator steps={steps} currentStep={currentStep} />
            </CardContent>
          </Card>

          {/* Мотивирующие сообщения */}
          {showMotivationalMessage && completedCount > 0 && (
            <MotivationalMessage
              type="step-completed"
              message={`Отлично! Вы заполнили ${completedCount === 1 ? 'первый раздел' : `${completedCount} раздела`}. ${remainingSteps > 0 ? `Осталось ${remainingSteps} ${remainingSteps === 1 ? 'раздел' : 'разделов'}.` : 'Почти готово!'}`}
              progress={progressPercentage}
              remainingSteps={remainingSteps}
              className="mb-6"
            />
          )}

          {/* Подсказка для формы создания резюме */}
          <HelpfulHint
            id="resume-creation-hint"
            message="💡 Совет: Чем подробнее вы заполните резюме, тем точнее система найдет подходящие вакансии. Особенно важно указать навыки и опыт работы."
            variant="info"
            className="mb-6"
          />
        </div>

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
                      <FormLabel>Название резюме</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Например: Frontend Developer с опытом 5 лет" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="summary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Краткое описание</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Краткое описание вашего опыта, ключевых навыков и профессиональных достижений" 
                          {...field} 
                          rows={6}
                        />
                      </FormControl>
                      <FormDescription>
                        Это первое, что увидят работодатели. Сделайте описание лаконичным и привлекательным.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
            
            <ExperienceForm />
            <EducationForm />
            <SkillsForm />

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
                        <FormLabel className="text-base">Активное резюме</FormLabel>
                        <FormDescription>
                          Ваше резюме будет видно работодателям и участвовать в подборе вакансий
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
                onClick={() => router.push('/candidate/resumes')}
              >
                Отмена
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Сохранение...' : 'Создать резюме'}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  )
}
