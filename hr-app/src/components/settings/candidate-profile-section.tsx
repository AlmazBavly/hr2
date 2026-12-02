'use client'

import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AvatarUpload } from './avatar-upload'
import { InlineEditField } from './inline-edit-field'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from '@/components/ui/toast'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface CandidateProfileData {
  avatarUrl?: string
  fullName: string
  email: string
  phone?: string
  bio?: string
  location?: string
}

interface CandidateProfileSectionProps {
  initialData: CandidateProfileData
  onSave: (data: Partial<CandidateProfileData>) => Promise<void>
  onAvatarUpload?: (file: File) => Promise<string>
  onEmailVerification?: () => Promise<void>
  onPhoneVerification?: (phone: string) => Promise<void>
}

export function CandidateProfileSection({
  initialData,
  onSave,
  onAvatarUpload,
  onEmailVerification,
  onPhoneVerification,
}: CandidateProfileSectionProps) {
  const [profileData, setProfileData] = useState<CandidateProfileData>(initialData)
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

  // Валидация телефона
  const validatePhone = (phone: string): string | null => {
    if (!phone) return null // телефон опционален
    const phoneRegex = /^(\+7|8)?[\s-]?\(?[489][0-9]{2}\)?[\s-]?[0-9]{3}[\s-]?[0-9]{2}[\s-]?[0-9]{2}$/
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      return 'Введите корректный номер телефона'
    }
    return null
  }

  const handleFieldSave = async (field: keyof CandidateProfileData, value: string) => {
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
      // Откатываем изменение
      setProfileData(profileData)
    }
  }

  const handleBioChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setProfileData({ ...profileData, bio: e.target.value })
    setHasChanges(true)
  }

  const handleSaveAll = async () => {
    // Валидация всех полей
    const newErrors: Record<string, string> = {}

    const emailError = validateEmail(profileData.email)
    if (emailError) newErrors.email = emailError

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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Профиль пользователя</CardTitle>
            <CardDescription>Управление персональными данными</CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              Редактировать
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Avatar */}
        <div className="flex flex-col items-center">
          <AvatarUpload
            currentAvatarUrl={profileData.avatarUrl}
            fallbackText={getInitials(profileData.fullName)}
            onUpload={onAvatarUpload ?? (async () => '')}
            size="lg"
            disabled={!isEditing || !onAvatarUpload}
          />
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
            label="ФИО"
            value={profileData.fullName}
            onSave={(value) => handleFieldSave('fullName', value)}
            placeholder="Введите ваше полное имя"
            required
            disabled={!isEditing}
          />

          <div className="space-y-2">
            <InlineEditField
              label="Email"
              value={profileData.email}
              onSave={(value) => handleFieldSave('email', value)}
              type="email"
              placeholder="example@mail.com"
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

          <InlineEditField
            label="Местоположение"
            value={profileData.location || ''}
            onSave={(value) => handleFieldSave('location', value)}
            placeholder="Город, страна"
            disabled={!isEditing}
          />

          {/* Описание */}
          <div className="space-y-2">
            <label className="text-sm font-medium">О себе</label>
            {isEditing ? (
              <Textarea
                value={profileData.bio || ''}
                onChange={handleBioChange}
                placeholder="Расскажите о себе, своих навыках и опыте..."
                rows={4}
                maxLength={1000}
                className={errors.bio ? 'border-destructive' : ''}
              />
            ) : (
              <p className={`${dashboardStyles.detailRow} min-h-[60px] whitespace-pre-wrap break-words px-3 py-2 text-base`}>
                {profileData.bio || (
                  <span className="text-muted-foreground italic">Не указано</span>
                )}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {(profileData.bio || '').length}/1000 символов
            </p>
            {errors.bio && <p className="text-sm text-destructive">{errors.bio}</p>}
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

