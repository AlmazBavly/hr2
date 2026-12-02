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
import { Trash2, Plus } from 'lucide-react'
import { ResumeFormValues } from '@/types/resume'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function SkillsForm() {
  const { control } = useFormContext<ResumeFormValues>()
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'skills',
  })

  const levels = [
    { value: "1", label: "Начальный" },
    { value: "2", label: "Средний" },
    { value: "3", label: "Продвинутый" },
    { value: "4", label: "Эксперт" },
  ]

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-xl">Навыки</CardTitle>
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
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <FormField
                  control={control}
                  name={`skills.${index}.name`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Название навыка</FormLabel>
                      <FormControl>
                        <Input placeholder="React" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={control}
                name={`skills.${index}.level`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Уровень</FormLabel>
                    <Select 
                      onValueChange={(value) => field.onChange(parseInt(value))} 
                      defaultValue={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Выберите уровень" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {levels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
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
              name={`skills.${index}.years`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Опыт (лет)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="0" 
                      step="0.5" 
                      placeholder="2.5" 
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value ? parseFloat(e.target.value) : 0
                        field.onChange(value)
                      }} 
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
          className="w-full flex items-center"
          onClick={() => {
            append({
              name: '',
              level: 1,
              years: 0,
            })
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Добавить навык
        </Button>
      </CardContent>
    </Card>
  )
}
