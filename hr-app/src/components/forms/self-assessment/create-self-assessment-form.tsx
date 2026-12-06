'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Trash2 } from 'lucide-react'
import { matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import { useToast } from '@/components/ui/use-toast'
import { CreateSelfAssessmentCardRequest } from '@/types/matching'

const itemSchema = z.object({
  category: z.string().min(1, 'Категория обязательна'),
  name: z.string().min(1, 'Название обязательно'),
  description: z.string().optional(),
  normativeScore: z.number().min(1).max(4),
  order: z.number().min(1),
})

const formSchema = z.object({
  items: z.array(itemSchema).min(1, 'Добавьте хотя бы один пункт самооценки'),
})

type FormValues = z.infer<typeof formSchema>

interface CreateSelfAssessmentFormProps {
  matchId: string
  onSuccess?: () => void
  onCancel?: () => void
}

const REQUIREMENT_CATEGORIES = [
  { value: 'hardSkill', label: 'Hard Skill (Технический навык)' },
  { value: 'softSkill', label: 'Soft Skill (Мягкий навык)' },
  { value: 'experience', label: 'Опыт работы' },
  { value: 'education', label: 'Образование' },
]

export function CreateSelfAssessmentForm({
  matchId,
  onSuccess,
  onCancel,
}: CreateSelfAssessmentFormProps) {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      items: [],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)
    try {
      // Сортируем по порядку и присваиваем порядок
      const itemsWithOrder = data.items.map((item, index) => ({
        ...item,
        order: index + 1,
      }))

      const requestData: CreateSelfAssessmentCardRequest = {
        matchId,
        items: itemsWithOrder,
      }

      const response = await matchingAPI.createSelfAssessmentCard(requestData)
      
      if (response.data.success) {
        toast({
          title: 'Успешно',
          description: 'Карта самооценки создана. Теперь вы можете отправить ее кандидату.',
        })
        onSuccess?.()
      } else {
        throw new Error(response.data.message || 'Ошибка при создании карты')
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, error instanceof Error ? error.message : 'Не удалось создать карту самооценки'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const addItem = () => {
    append({
      category: 'hardSkill',
      name: '',
      description: '',
      normativeScore: 3,
      order: fields.length + 1,
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Создание карты самооценки</CardTitle>
            <CardDescription>
              Заполните пункты самооценки с нормативными оценками (1-4). 
              Кандидат не увидит нормативные оценки, только названия критериев.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {fields.map((field, index) => (
              <Card key={field.id} className="p-4 relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(index)}
                  className="absolute right-2 top-2"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`items.${index}.category`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Категория</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Выберите категорию" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {REQUIREMENT_CATEGORIES.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>
                                  {cat.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`items.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Название критерия</FormLabel>
                          <FormControl>
                            <Input placeholder="Например: JavaScript" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name={`items.${index}.description`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Описание (необязательно)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Дополнительное описание критерия"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`items.${index}.normativeScore`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Нормативная оценка (1-4)</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(parseInt(value))}
                          defaultValue={field.value?.toString()}
                        >
                          <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Выберите оценку" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">1 - Не соответствует</SelectItem>
                          <SelectItem value="2">2 - Частично подходит</SelectItem>
                          <SelectItem value="3">3 - Соответствует</SelectItem>
                          <SelectItem value="4">4 - Идеально</SelectItem>
                        </SelectContent>
                      </Select>
                        <FormDescription>
                          Эта оценка скрыта от кандидата. Она используется для сравнения с самооценкой кандидата.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Card>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={addItem}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Добавить пункт самооценки
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Отмена
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting || fields.length === 0}>
            {isSubmitting ? 'Создание...' : 'Создать карту самооценки'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

