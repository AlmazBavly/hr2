'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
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
import { Trash2, Plus, FileText, Info } from 'lucide-react'
import { VacancyFormValues, REQUIREMENT_CATEGORIES } from '@/types/vacancy'

export function SelfAssessmentForm() {
  const { control, watch } = useFormContext<VacancyFormValues>()
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'selfAssessmentItems',
  })

  const requirements = watch('requirements')

  // Автоматически заполняем карту самооценки на основе требований, если она пустая
  const initializeFromRequirements = () => {
    if (fields.length === 0 && requirements && requirements.length > 0) {
      requirements.forEach((req, index) => {
        append({
          category: req.category,
          name: req.name,
          description: `Минимальный уровень: ${req.minimumLevel}, Важность: ${req.importance}`,
          normativeScore: req.importance, // Используем важность как нормативную оценку
          order: index + 1,
        })
      })
    }
  }

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Вопросы для проверки кандидата
            </CardTitle>
            <CardDescription className="mt-2">
              Создайте вопросы, которые помогут быстро оценить соответствие кандидата требованиям вакансии. 
              Кандидат ответит &quot;Да&quot; или &quot;Нет&quot; на каждый вопрос. Эти вопросы будут отправлены кандидату
              после того, как вы выразите интерес к его резюме. Нормативные оценки (1-4) скрыты от кандидата.
            </CardDescription>
          </div>
          {fields.length === 0 && requirements && requirements.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={initializeFromRequirements}
            >
              <Plus className="h-4 w-4 mr-2" />
              Заполнить из требований
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {fields.length === 0 && (
          <div className="space-y-4">
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Info className="h-4 w-4" />
                💡 Советы по вопросам:
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Спросите о конкретных навыках (JavaScript, React, AWS)</li>
                <li>Проверьте опыт в нужных областях</li>
                <li>Убедитесь в наличии необходимых сертификатов</li>
                <li>Рекомендуется не более 7-10 вопросов для лучшего отклика</li>
              </ul>
            </div>
            
            <div className={`${dashboardStyles.detailRow} p-4`}>
              <h4 className="font-semibold text-sm mb-3">📝 Образцы вопросов:</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { text: 'Есть ли у вас опыт работы с React?', category: 'hardSkill' },
                  { text: 'Знаете ли вы AWS?', category: 'hardSkill' },
                  { text: 'Имеете ли вы опыт с микросервисами?', category: 'hardSkill' },
                  { text: 'Есть ли у вас опыт работы в команде?', category: 'softSkill' },
                  { text: 'Имеете ли вы сертификацию по данной технологии?', category: 'education' },
                ].map((template, idx) => (
                  <Button
                    key={idx}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      append({
                        category: template.category,
                        name: template.text,
                        description: '',
                        normativeScore: 3,
                        order: fields.length + 1,
                      })
                    }}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    {template.text}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="text-center py-4 text-muted-foreground">
              <p>Нажмите на шаблон выше или &quot;Заполнить из требований&quot; чтобы автоматически создать вопросы</p>
              <p className="text-sm mt-2">или добавьте вопросы вручную</p>
            </div>
          </div>
        )}

        {fields.map((field, index) => (
          <div
            key={field.id}
            className={`${dashboardStyles.detailRow} relative space-y-4 p-4`}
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
                name={`selfAssessmentItems.${index}.category`}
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
                control={control}
                name={`selfAssessmentItems.${index}.name`}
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
              control={control}
              name={`selfAssessmentItems.${index}.description`}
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
              control={control}
              name={`selfAssessmentItems.${index}.normativeScore`}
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

            <FormField
              control={control}
              name={`selfAssessmentItems.${index}.order`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Порядок отображения</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => append({
            category: 'hardSkill',
            name: '',
            description: '',
            normativeScore: 3,
            order: fields.length + 1,
          })}
        >
          <Plus className="h-4 w-4 mr-2" />
          Добавить вопрос
        </Button>
      </CardContent>
    </Card>
  )
}

