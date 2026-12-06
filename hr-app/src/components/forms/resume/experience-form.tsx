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
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Trash2, Plus, PlusCircle } from 'lucide-react'
import { ResumeFormValues } from '@/types/resume'

export function ExperienceForm() {
  const { control, watch, setValue } = useFormContext<ResumeFormValues>()
  
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'experiences',
  })

  const experiences = watch('experiences')

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="text-xl">Опыт работы</CardTitle>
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
                name={`experiences.${index}.position`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Должность</FormLabel>
                    <FormControl>
                      <Input placeholder="Frontend Developer" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`experiences.${index}.company`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Компания</FormLabel>
                    <FormControl>
                      <Input placeholder="ООО Технологии" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={control}
              name={`experiences.${index}.location`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Местоположение</FormLabel>
                  <FormControl>
                    <Input placeholder="Москва (удаленно)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`experiences.${index}.startDate`}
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
                name={`experiences.${index}.endDate`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Дата окончания</FormLabel>
                    <FormControl>
                      <Input 
                        type="month" 
                        {...field} 
                        disabled={
                          experiences[index]?.isCurrent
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
              name={`experiences.${index}.isCurrent`}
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
                    Я сейчас работаю здесь
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name={`experiences.${index}.description`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Описание должностных обязанностей</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Опишите ваши основные обязанности и достижения" 
                      {...field} 
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <div className="flex justify-between items-center mb-2">
                <FormLabel>Ключевые достижения</FormLabel>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    const currentAchievements = experiences[index]?.achievements || []
                    setValue(`experiences.${index}.achievements`, [...currentAchievements, ''])
                  }}
                  className="h-8 px-2 text-xs"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Добавить достижение
                </Button>
              </div>

              {(experiences[index]?.achievements || []).map((achievement: string, achievementIndex: number) => (
                <div key={achievementIndex} className="flex mb-2">
                  <FormField
                    control={control}
                    name={`experiences.${index}.achievements.${achievementIndex}`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <Input
                              placeholder="Например: Увеличил скорость загрузки сайта на 40%"
                              {...field}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                const currentAchievements = [...(experiences[index]?.achievements || [])]
                                currentAchievements.splice(achievementIndex, 1)
                                setValue(`experiences.${index}.achievements`, currentAchievements)
                              }}
                              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 text-destructive hover:text-destructive-foreground hover:bg-destructive"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          className="w-full flex items-center"
          onClick={() => {
            append({
              position: '',
              company: '',
              location: '',
              startDate: '',
              endDate: '',
              isCurrent: false,
              description: '',
              achievements: [''],
            })
          }}
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Добавить опыт работы
        </Button>
      </CardContent>
    </Card>
  )
}
