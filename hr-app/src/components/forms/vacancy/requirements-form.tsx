'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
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
            className={`${dashboardStyles.detailRow} relative space-y-4 p-4`}
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(index)}
              className="absolute right-2 top-2 h-8 w-8 text-destructive hover:text-destructive-foreground hover:bg-destructive"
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
                    <Select 
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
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
