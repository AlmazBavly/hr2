'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Globe, Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from '@/components/ui/toast'

interface GeneralSettingsProps {
  language: string
  profileVisibility: 'public' | 'private'
  onLanguageChange: (language: string) => Promise<void>
  onVisibilityChange: (visibility: 'public' | 'private') => Promise<void>
}

const languages = [
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
  { value: 'kz', label: 'Қазақша' },
]

export function GeneralSettings({
  language: initialLanguage,
  profileVisibility: initialVisibility,
  onLanguageChange,
  onVisibilityChange,
}: GeneralSettingsProps) {
  const [language, setLanguage] = useState(initialLanguage)
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'private'>(initialVisibility)
  const [isSavingLanguage, setIsSavingLanguage] = useState(false)
  const [isSavingVisibility, setIsSavingVisibility] = useState(false)

  const handleLanguageChange = async (newLanguage: string) => {
    setLanguage(newLanguage)
    setIsSavingLanguage(true)

    try {
      await onLanguageChange(newLanguage)
      toast({
        title: 'Язык изменен',
        description: 'Язык интерфейса успешно изменен. Страница будет перезагружена.',
        variant: 'success',
      })
      // Перезагружаем страницу через небольшую задержку
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    } catch (error) {
      // Откатываем изменение
      setLanguage(initialLanguage)
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось изменить язык',
        variant: 'destructive',
      })
    } finally {
      setIsSavingLanguage(false)
    }
  }

  const handleVisibilityChange = async (checked: boolean) => {
    const newVisibility = checked ? 'public' : 'private'
    setProfileVisibility(newVisibility)
    setIsSavingVisibility(true)

    try {
      await onVisibilityChange(newVisibility)
      toast({
        title: 'Видимость изменена',
        description: checked
          ? 'Ваш профиль теперь виден всем пользователям'
          : 'Ваш профиль скрыт от других пользователей',
        variant: 'success',
      })
    } catch (error) {
      // Откатываем изменение
      setProfileVisibility(initialVisibility)
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось изменить видимость',
        variant: 'destructive',
      })
    } finally {
      setIsSavingVisibility(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5" />
          <CardTitle>Общие настройки</CardTitle>
        </div>
        <CardDescription>Настройки языка и видимости профиля</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Язык интерфейса */}
        <div className="space-y-2">
          <Label htmlFor="language">Язык интерфейса</Label>
          <Select
            value={language}
            onValueChange={handleLanguageChange}
            disabled={isSavingLanguage}
          >
            <SelectTrigger id="language" className="w-full">
              <SelectValue placeholder="Выберите язык" />
            </SelectTrigger>
            <SelectContent>
              {languages.map((lang) => (
                <SelectItem key={lang.value} value={lang.value}>
                  {lang.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isSavingLanguage && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Сохранение...
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Изменение языка перезагрузит страницу
          </p>
        </div>

        {/* Видимость профиля */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="space-y-0.5 flex-1">
            <div className="flex items-center gap-2">
              {profileVisibility === 'public' ? (
                <Eye className="h-4 w-4 text-muted-foreground" />
              ) : (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              )}
              <Label htmlFor="profile-visibility" className="text-base cursor-pointer">
                Публичный профиль
              </Label>
            </div>
            <p className="text-sm text-muted-foreground">
              {profileVisibility === 'public'
                ? 'Ваш профиль виден всем пользователям платформы'
                : 'Ваш профиль скрыт и доступен только вам'}
            </p>
          </div>
          <Switch
            id="profile-visibility"
            checked={profileVisibility === 'public'}
            onCheckedChange={handleVisibilityChange}
            disabled={isSavingVisibility}
          />
        </div>
        {isSavingVisibility && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Сохранение...
          </div>
        )}
      </CardContent>
    </Card>
  )
}

