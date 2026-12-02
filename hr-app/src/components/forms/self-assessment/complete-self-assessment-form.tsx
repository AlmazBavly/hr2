'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Checkbox } from '@/components/ui/checkbox'
import { matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import { useToast } from '@/components/ui/use-toast'
import { SelfAssessmentCard, CompleteSelfAssessmentRequest } from '@/types/matching'
import { Info, CheckCircle2 } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'

const formSchema = z.object({
  hasExperience: z.record(z.string(), z.boolean()),
})

type FormValues = z.infer<typeof formSchema>

interface CompleteSelfAssessmentFormProps {
  card: SelfAssessmentCard
  onSuccess?: () => void
}

export function CompleteSelfAssessmentForm({
  card,
  onSuccess,
}: CompleteSelfAssessmentFormProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Создаем объект с начальными значениями
  const defaultHasExperience: Record<string, boolean> = {}
  
  card.items.forEach((item) => {
    // Если уже есть ответ, используем его, иначе false
    defaultHasExperience[item.id] = item.candidateHasExperience ?? false
  })

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hasExperience: defaultHasExperience,
    },
  })

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)
    try {
      // Валидация: проверяем, что все пункты заполнены
      const allItemsFilled = card.items.every(item => {
        return data.hasExperience[item.id] !== undefined
      })

      if (!allItemsFilled) {
        toast({
          title: 'Ошибка',
          description: 'Пожалуйста, ответьте на все вопросы',
          variant: 'destructive',
        })
        setIsSubmitting(false)
        return
      }

      const requestData: CompleteSelfAssessmentRequest = {
        hasExperience: data.hasExperience,
      }

      const response = await matchingAPI.completeSelfAssessment(card.id, requestData)
      
      if (response.data.success) {
        toast({
          title: '✅ Спасибо! Все ответы отправлены',
          description: 'Компания получила вашу информацию. Они свяжутся с вами в ближайшее время, если вы подходите для собеседования.',
          variant: 'success',
        })
        onSuccess?.()
      } else {
        throw new Error(response.data.message || 'Ошибка при отправке самооценки')
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, error instanceof Error ? error.message : 'Не удалось отправить самооценку'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const sortedItems = [...card.items].sort((a, b) => a.order - b.order)
  const watchedValues = form.watch('hasExperience')
  
  // Подсчитываем прогресс заполнения
  const answeredCount = Object.values(watchedValues).filter(v => v !== undefined).length
  const totalCount = sortedItems.length
  const progressPercentage = totalCount > 0 ? (answeredCount / totalCount) * 100 : 0

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Ответьте на вопросы компании</AlertTitle>
          <AlertDescription>
            Компания хочет лучше узнать, подходите ли вы для этой вакансии. 
            Это займет всего 2-3 минуты. Отметьте &quot;Да&quot; для каждого критерия, если у вас есть соответствующий опыт.
            Подробности вы обсудите на собеседовании.
          </AlertDescription>
        </Alert>

        {/* Прогресс заполнения */}
        {totalCount > 0 && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    Вопрос {answeredCount} из {totalCount}
                  </span>
                  <span className="text-muted-foreground">
                    {Math.round(progressPercentage)}% готово
                  </span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
                {answeredCount > 0 && answeredCount < totalCount && (
                  <p className="text-sm text-primary flex items-center gap-1">
                    <span>🌟</span>
                    Отлично идет! Осталось {totalCount - answeredCount} {totalCount - answeredCount === 1 ? 'вопрос' : totalCount - answeredCount < 5 ? 'вопроса' : 'вопросов'}.
                  </p>
                )}
                {answeredCount === totalCount && (
                  <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    Отлично! Все вопросы заполнены. Можете отправить ответы.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>
              {card.match?.vacancy ? (
                <>Ответьте на вопросы компании &quot;{card.match.vacancy.employer?.companyName}&quot;</>
              ) : (
                <>Вопросы для проверки</>
              )}
            </CardTitle>
            <CardDescription>
              {card.match?.vacancy && (
                <div className="mb-2 font-medium">
                  Должность: {card.match.vacancy.title}
                </div>
              )}
              Отметьте галочкой &quot;Да&quot; для каждого критерия, если у вас есть опыт работы по исполнению соответствующих должностных обязанностей.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sortedItems.map((item, index) => (
              <Card key={item.id} className="p-4">
                <FormField
                  control={form.control}
                  name={`hasExperience.${item.id}`}
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <div className="min-h-[44px] min-w-[44px] flex items-center justify-center">
                        <FormControl>
                          <Checkbox checked={field.value} onCheckedChange={field.onChange} className="h-5 w-5" />
                        </FormControl>
                      </div>
                      <div className="space-y-1 leading-none flex-1 min-h-[44px] flex items-center">
                        <FormLabel className="font-semibold text-base cursor-pointer">
                          {item.name}
                        </FormLabel>
                        {item.description && (
                          <p className="text-sm text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Категория: {item.category === 'hardSkill' ? 'Технический навык' : 
                                      item.category === 'softSkill' ? 'Личное качество' :
                                      item.category === 'experience' ? 'Опыт работы' : 
                                      item.category === 'education' ? 'Образование' : item.category}
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
              </Card>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button 
            type="submit" 
            disabled={isSubmitting}
            className="min-h-[44px] min-w-[160px]"
          >
            {isSubmitting ? 'Отправка...' : 'Отправить самооценку'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

