'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AvatarUpload } from './avatar-upload'
import { InlineEditField } from './inline-edit-field'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Save, Loader2, AlertCircle } from 'lucide-react'
import { toast } from '@/components/ui/toast'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface EmployerProfileData {
  logoUrl?: string
  companyName: string
  contactName: string
  email: string
  phone?: string
  websiteUrl?: string
  industry?: string
  size?: string
  description?: string
}

interface EmployerProfileSectionProps {
  initialData: EmployerProfileData
  onSave: (data: Partial<EmployerProfileData>) => Promise<void>
  onLogoUpload?: (file: File) => Promise<string>
  onEmailVerification?: () => Promise<void>
  onPhoneVerification?: (phone: string) => Promise<void>
}

export function EmployerProfileSection({
  initialData,
  onSave,
  onLogoUpload,
  onEmailVerification,
  onPhoneVerification,
}: EmployerProfileSectionProps) {
  const [profileData, setProfileData] = useState<EmployerProfileData>(initialData)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hasChanges, setHasChanges] = useState(false)

  // Валидация email
  const validateEmail = (email: string): string | null => {
    if (!email) return 'Email обязателен'
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return 'Введите корректный email'
    }
    return null
  }

  // Валидация URL
  const validateUrl = (url: string): string | null => {
    if (!url) return null
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`)
      return null
    } catch {
      return 'Введите корректный URL'
    }
  }

  // Валидация телефона
  const validatePhone = (phone: string): string | null => {
    if (!phone) return null
    const phoneRegex = /^(\+7|8)?[\s-]?\(?[489][0-9]{2}\)?[\s-]?[0-9]{3}[\s-]?[0-9]{2}[\s-]?[0-9]{2}$/
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      return 'Введите корректный номер телефона'
    }
    return null
  }

  const handleFieldSave = async (field: keyof EmployerProfileData, value: string) => {
    const newData = { ...profileData, [field]: value }
    setProfileData(newData)
    setHasChanges(true)

    try {
      await onSave({ [field]: value })
      toast({
        title: 'Сохранено',
        description: 'Изменения успешно сохранены',
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось сохранить изменения',
        variant: 'destructive',
      })
      setProfileData(profileData)
    }
  }

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setProfileData({ ...profileData, description: e.target.value })
    setHasChanges(true)
  }

  const handleSaveAll = async () => {
    const newErrors: Record<string, string> = {}

    const emailError = validateEmail(profileData.email)
    if (emailError) newErrors.email = emailError

    if (profileData.websiteUrl) {
      const urlError = validateUrl(profileData.websiteUrl)
      if (urlError) newErrors.websiteUrl = urlError
    }

    if (profileData.phone) {
      const phoneError = validatePhone(profileData.phone)
      if (phoneError) newErrors.phone = phoneError
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsSaving(true)
    setErrors({})

    try {
      await onSave(profileData)
      setHasChanges(false)
      setIsEditing(false)
      toast({
        title: 'Профиль обновлен',
        description: 'Все изменения успешно сохранены',
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось сохранить профиль',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setProfileData(initialData)
    setErrors({})
    setHasChanges(false)
    setIsEditing(false)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const companySizeOptions = [
    '1-10 сотрудников',
    '11-50 сотрудников',
    '51-200 сотрудников',
    '201-500 сотрудников',
    '501-1000 сотрудников',
    '1000+ сотрудников',
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Профиль компании</CardTitle>
            <CardDescription>Управление информацией о компании</CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              Редактировать
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center">
          <AvatarUpload
            currentAvatarUrl={profileData.logoUrl}
            fallbackText={getInitials(profileData.companyName)}
            onUpload={onLogoUpload ?? (async () => '')}
            size="lg"
            disabled={!isEditing || !onLogoUpload}
          />
          <p className="text-xs text-muted-foreground mt-2">Логотип компании</p>
        </div>

        {hasChanges && isEditing && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              У вас есть несохраненные изменения. Не забудьте сохранить их.
            </AlertDescription>
          </Alert>
        )}

        {/* Основные поля */}
        <div className="space-y-4">
          <InlineEditField
            label="Название компании"
            value={profileData.companyName}
            onSave={(value) => handleFieldSave('companyName', value)}
            placeholder="Введите название компании"
            required
            disabled={!isEditing}
          />

          <InlineEditField
            label="Контактное лицо"
            value={profileData.contactName}
            onSave={(value) => handleFieldSave('contactName', value)}
            placeholder="ФИО контактного лица"
            required
            disabled={!isEditing}
          />

          <div className="space-y-2">
            <InlineEditField
              label="Email"
              value={profileData.email}
              onSave={(value) => handleFieldSave('email', value)}
              type="email"
              placeholder="company@example.com"
              validation={validateEmail}
              required
              disabled={!isEditing}
            />
            {onEmailVerification && profileData.email && (
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    await onEmailVerification()
                    toast({
                      title: 'Код подтверждения отправлен',
                      description: 'Проверьте вашу почту',
                      variant: 'info',
                    })
                  } catch (error) {
                    toast({
                      title: 'Ошибка',
                      description: error instanceof Error ? error.message : 'Не удалось отправить код',
                      variant: 'destructive',
                    })
                  }
                }}
                disabled={!isEditing}
              >
                Подтвердить email
              </Button>
            )}
          </div>

          {(onPhoneVerification || profileData.phone) && (
          <div className="space-y-2">
            <InlineEditField
              label="Телефон"
              value={profileData.phone || ''}
              onSave={(value) => handleFieldSave('phone', value)}
              type="tel"
              placeholder="+7 (999) 123-45-67"
              validation={validatePhone}
              disabled={!isEditing}
            />
            {onPhoneVerification && profileData.phone && (
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    await onPhoneVerification(profileData.phone!)
                    toast({
                      title: 'Код подтверждения отправлен',
                      description: 'Проверьте SMS на вашем телефоне',
                      variant: 'info',
                    })
                  } catch (error) {
                    toast({
                      title: 'Ошибка',
                      description: error instanceof Error ? error.message : 'Не удалось отправить код',
                      variant: 'destructive',
                    })
                  }
                }}
                disabled={!isEditing}
              >
                Подтвердить телефон
              </Button>
            )}
          </div>
          )}

          <InlineEditField
            label="Веб-сайт"
            value={profileData.websiteUrl || ''}
            onSave={(value) => handleFieldSave('websiteUrl', value)}
            type="text"
            placeholder="example.com"
            validation={validateUrl}
            disabled={!isEditing}
          />

          <InlineEditField
            label="Отрасль"
            value={profileData.industry || ''}
            onSave={(value) => handleFieldSave('industry', value)}
            placeholder="IT, Финансы, Торговля..."
            disabled={!isEditing}
          />

          {/* Описание компании */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Описание компании</label>
            {isEditing ? (
              <Textarea
                value={profileData.description || ''}
                onChange={handleDescriptionChange}
                placeholder="Расскажите о вашей компании, миссии, ценностях..."
                rows={4}
                maxLength={2000}
                className={errors.description ? 'border-destructive' : ''}
              />
            ) : (
              <p className={`${dashboardStyles.detailRow} min-h-[60px] whitespace-pre-wrap break-words px-3 py-2 text-base`}>
                {profileData.description || (
                  <span className="text-muted-foreground italic">Не указано</span>
                )}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {(profileData.description || '').length}/2000 символов
            </p>
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>
        </div>

        {/* Кнопки действий */}
        {isEditing && (
          <div className="flex items-center gap-2 pt-4 border-t">
            <Button onClick={handleSaveAll} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Сохранение...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Сохранить все изменения
                </>
              )}
            </Button>
            <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
              Отмена
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

