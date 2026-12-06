'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Trash2, Plus } from 'lucide-react'
import { ResumeFormValues } from '@/types/resume'

export function EducationForm() {
  const { control, formState } = useFormContext<ResumeFormValues>()
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'educations',
  })

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-xl">Образование</CardTitle>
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
                name={`educations.${index}.institution`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Учебное заведение</FormLabel>
                    <FormControl>
                      <Input placeholder="Московский государственный университет" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`educations.${index}.degree`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Степень / Квалификация</FormLabel>
                    <FormControl>
                      <Input placeholder="Бакалавр" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name={`educations.${index}.fieldOfStudy`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Специальность</FormLabel>
                  <FormControl>
                    <Input placeholder="Информатика и вычислительная техника" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`educations.${index}.startDate`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Дата начала</FormLabel>
                    <FormControl>
                      <Input type="month" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`educations.${index}.endDate`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Дата окончания</FormLabel>
                    <FormControl>
                      <Input 
                        type="month" 
                        {...field} 
                        disabled={
                          control._formValues.educations?.[index]?.isCurrent
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name={`educations.${index}.isCurrent`}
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
                    Я сейчас учусь здесь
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
              institution: '',
              degree: '',
              fieldOfStudy: '',
              startDate: '',
              endDate: '',
              isCurrent: false,
            })
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Добавить образование
        </Button>
      </CardContent>
    </Card>
  )
}
