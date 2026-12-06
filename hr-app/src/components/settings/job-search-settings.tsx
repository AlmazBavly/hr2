'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { toast } from '@/components/ui/toast'

interface JobSearchSettingsProps {
  initialData?: {
    desiredPosition?: string
    salaryMin?: number
    salaryMax?: number
    employmentTypes?: string[]
    relocationWillingness?: 'no' | 'domestic' | 'international'
    preferredCities?: string[]
    notify90Plus?: boolean
    notify80Plus?: boolean
    notify70Plus?: boolean
    salaryNotification?: 'above' | 'range' | 'all'
  }
  onSave?: (data: NonNullable<JobSearchSettingsProps['initialData']>) => Promise<void>
}

export function JobSearchSettings({ initialData, onSave }: JobSearchSettingsProps) {
  const [desiredPosition, setDesiredPosition] = useState(initialData?.desiredPosition || '')
  const [salaryMin, setSalaryMin] = useState(initialData?.salaryMin || 150000)
  const [salaryMax, setSalaryMax] = useState(initialData?.salaryMax || 300000)
  const [employmentTypes, setEmploymentTypes] = useState<string[]>(initialData?.employmentTypes || ['full-time', 'remote'])
  const [relocationWillingness, setRelocationWillingness] = useState<'no' | 'domestic' | 'international'>(initialData?.relocationWillingness || 'no')
  const [preferredCities, setPreferredCities] = useState<string[]>(initialData?.preferredCities || ['Москва'])
  const [notify90Plus, setNotify90Plus] = useState(initialData?.notify90Plus ?? true)
  const [notify80Plus, setNotify80Plus] = useState(initialData?.notify80Plus ?? true)
  const [notify70Plus, setNotify70Plus] = useState(initialData?.notify70Plus ?? false)
  const [salaryNotification, setSalaryNotification] = useState<'above' | 'range' | 'all'>(initialData?.salaryNotification || 'above')
  const [isSaving, setIsSaving] = useState(false)

  const handleEmploymentTypeToggle = (type: string) => {
    setEmploymentTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    )
  }

  const handleCityRemove = (city: string) => {
    setPreferredCities(prev => prev.filter(c => c !== city))
  }

  const handleCityAdd = () => {
    const city = prompt('Введите название города:')
    if (city && !preferredCities.includes(city)) {
      setPreferredCities(prev => [...prev, city])
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const data = {
        desiredPosition,
        salaryMin,
        salaryMax,
        employmentTypes,
        relocationWillingness,
        preferredCities,
        notify90Plus,
        notify80Plus,
        notify70Plus,
        salaryNotification,
      }
      
      if (onSave) {
        await onSave(data)
      }
      
      toast({
        title: 'Настройки сохранены',
        description: 'Ваши предпочтения по поиску работы обновлены',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: 'Не удалось сохранить настройки',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>ЖЕЛАЕМАЯ ПОЗИЦИЯ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="desiredPosition">Желаемая должность *</Label>
            <Input
              id="desiredPosition"
              value={desiredPosition}
              onChange={(e) => setDesiredPosition(e.target.value)}
              placeholder="Старший менеджер проекта, Руководитель проектов"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="salaryMin">От (₽/месяц)</Label>
              <Input
                id="salaryMin"
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(Number(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="salaryMax">До (₽/месяц)</Label>
              <Input
                id="salaryMax"
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <Label>Тип занятости</Label>
            <div className="space-y-2 mt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="full-time"
                  checked={employmentTypes.includes('full-time')}
                  onCheckedChange={() => handleEmploymentTypeToggle('full-time')}
                />
                <Label htmlFor="full-time" className="font-normal cursor-pointer">Полная занятость</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remote"
                  checked={employmentTypes.includes('remote')}
                  onCheckedChange={() => handleEmploymentTypeToggle('remote')}
                />
                <Label htmlFor="remote" className="font-normal cursor-pointer">Удаленная работа</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="part-time"
                  checked={employmentTypes.includes('part-time')}
                  onCheckedChange={() => handleEmploymentTypeToggle('part-time')}
                />
                <Label htmlFor="part-time" className="font-normal cursor-pointer">Частичная занятость</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="project"
                  checked={employmentTypes.includes('project')}
                  onCheckedChange={() => handleEmploymentTypeToggle('project')}
                />
                <Label htmlFor="project" className="font-normal cursor-pointer">Проектная работа</Label>
              </div>
            </div>
          </div>

          <div>
            <Label>Готовность к переезду</Label>
            <RadioGroup value={relocationWillingness} onValueChange={(value) => { if (value === 'no' || value === 'domestic' || value === 'international') setRelocationWillingness(value) }} className="mt-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="no" id="no-relocation" />
                <Label htmlFor="no-relocation" className="font-normal cursor-pointer">Не готов к переезду</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="domestic" id="domestic-relocation" />
                <Label htmlFor="domestic-relocation" className="font-normal cursor-pointer">Готов к переезду внутри страны</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="international" id="international-relocation" />
                <Label htmlFor="international-relocation" className="font-normal cursor-pointer">Готов к переезду за границу</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ЛОКАЦИЯ</CardTitle>
        </CardHeader>
        <CardContent>
          <Label>Предпочитаемые города</Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {preferredCities.map((city) => (
              <div key={city} className="flex items-center gap-1 px-3 py-1 bg-muted rounded-md">
                <span className="text-sm">{city}</span>
                <button
                  type="button"
                  onClick={() => handleCityRemove(city)}
                  className="ml-1 text-muted-foreground hover:text-foreground"
                >
                  ×
                </button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCityAdd}
            >
              + Добавить город
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>АВТОМАТИЧЕСКИЕ УВЕДОМЛЕНИЯ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Уведомлять о новых вакансиях:</Label>
            <div className="space-y-2 mt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="notify90"
                  checked={notify90Plus}
                  onCheckedChange={(checked) => setNotify90Plus(checked as boolean)}
                />
                <Label htmlFor="notify90" className="font-normal cursor-pointer">
                  С совпадением 90%+ (сразу)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="notify80"
                  checked={notify80Plus}
                  onCheckedChange={(checked) => setNotify80Plus(checked as boolean)}
                />
                <Label htmlFor="notify80" className="font-normal cursor-pointer">
                  С совпадением 80%+ (ежедневная подборка)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="notify70"
                  checked={notify70Plus}
                  onCheckedChange={(checked) => setNotify70Plus(checked as boolean)}
                />
                <Label htmlFor="notify70" className="font-normal cursor-pointer">
                  С совпадением 70%+ (еженедельная подборка)
                </Label>
              </div>
            </div>
          </div>

          <div>
            <Label>Уведомлять о вакансиях с зарплатой:</Label>
            <RadioGroup value={salaryNotification} onValueChange={(value) => { if (value === 'above' || value === 'range' || value === 'all') setSalaryNotification(value) }} className="mt-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="above" id="salary-above" />
                <Label htmlFor="salary-above" className="font-normal cursor-pointer">
                  Выше моего запроса ({salaryMin.toLocaleString('ru-RU')}+ ₽)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="range" id="salary-range" />
                <Label htmlFor="salary-range" className="font-normal cursor-pointer">
                  В моем диапазоне ({salaryMin.toLocaleString('ru-RU')} - {salaryMax.toLocaleString('ru-RU')} ₽)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="salary-all" />
                <Label htmlFor="salary-all" className="font-normal cursor-pointer">
                  Все вакансии
                </Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={isSaving} className="w-full">
        Сохранить настройки
      </Button>
    </div>
  )
}

