'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Bell, Mail, Smartphone } from 'lucide-react'
import { toast } from '@/components/ui/toast'

export interface NotificationPreferences {
  email: {
    matches: boolean
    invitations: boolean
    messages: boolean
    updates: boolean
  }
  push: {
    matches: boolean
    invitations: boolean
    messages: boolean
  }
}

interface NotificationSettingsProps {
  initialPreferences?: NotificationPreferences
  onPreferencesChange: (preferences: NotificationPreferences) => Promise<void>
  userType: 'candidate' | 'employer'
}

const defaultPreferences: NotificationPreferences = {
  email: {
    matches: true,
    invitations: true,
    messages: true,
    updates: true,
  },
  push: {
    matches: true,
    invitations: true,
    messages: true,
  },
}

export function NotificationSettings({
  initialPreferences,
  onPreferencesChange,
  userType,
}: NotificationSettingsProps) {
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    initialPreferences || defaultPreferences
  )
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (initialPreferences) {
      setPreferences(initialPreferences)
    }
  }, [initialPreferences])

  const handleToggle = async (
    category: 'email' | 'push',
    key: keyof NotificationPreferences['email'] | keyof NotificationPreferences['push'],
    value: boolean
  ) => {
    const newPreferences = {
      ...preferences,
      [category]: {
        ...preferences[category],
        [key]: value,
      },
    }

    setPreferences(newPreferences)

    // Автосохранение
    setIsSaving(true)
    try {
      await onPreferencesChange(newPreferences)
      toast({
        title: 'Настройки сохранены',
        description: 'Ваши настройки уведомлений обновлены',
        variant: 'success',
      })
    } catch (error) {
      // Откатываем изменение при ошибке
      setPreferences(preferences)
      toast({
        title: 'Ошибка',
        description: error instanceof Error ? error.message : 'Не удалось сохранить настройки',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          <CardTitle>Уведомления</CardTitle>
        </div>
        <CardDescription>
          Управляйте тем, какие уведомления вы хотите получать
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Email уведомления */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <Label className="text-base font-semibold">Email уведомления</Label>
          </div>

          <div className="space-y-3 pl-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Новые совпадения</Label>
                <p className="text-xs text-muted-foreground">
                  {userType === 'candidate'
                    ? 'Уведомления о новых вакансиях'
                    : 'Уведомления о новых кандидатах'}
                </p>
              </div>
              <Switch
                checked={preferences.email.matches}
                onCheckedChange={(checked) => handleToggle('email', 'matches', checked)}
                disabled={isSaving}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Приглашения</Label>
                <p className="text-xs text-muted-foreground">
                  {userType === 'candidate'
                    ? 'Приглашения на собеседования'
                    : 'Отклики на вакансии'}
                </p>
              </div>
              <Switch
                checked={preferences.email.invitations}
                onCheckedChange={(checked) => handleToggle('email', 'invitations', checked)}
                disabled={isSaving}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Сообщения</Label>
                <p className="text-xs text-muted-foreground">Новые сообщения в чате</p>
              </div>
              <Switch
                checked={preferences.email.messages}
                onCheckedChange={(checked) => handleToggle('email', 'messages', checked)}
                disabled={isSaving}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Обновления системы</Label>
                <p className="text-xs text-muted-foreground">
                  Новые функции и важные обновления
                </p>
              </div>
              <Switch
                checked={preferences.email.updates}
                onCheckedChange={(checked) => handleToggle('email', 'updates', checked)}
                disabled={isSaving}
              />
            </div>
          </div>
        </div>

        {/* Push уведомления */}
        <div className="space-y-4 border-t pt-4">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-muted-foreground" />
            <Label className="text-base font-semibold">Push уведомления</Label>
          </div>

          <div className="space-y-3 pl-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Новые совпадения</Label>
                <p className="text-xs text-muted-foreground">
                  Мгновенные уведомления о совпадениях
                </p>
              </div>
              <Switch
                checked={preferences.push.matches}
                onCheckedChange={(checked) => handleToggle('push', 'matches', checked)}
                disabled={isSaving}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Приглашения</Label>
                <p className="text-xs text-muted-foreground">
                  Мгновенные уведомления о приглашениях
                </p>
              </div>
              <Switch
                checked={preferences.push.invitations}
                onCheckedChange={(checked) => handleToggle('push', 'invitations', checked)}
                disabled={isSaving}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Сообщения</Label>
                <p className="text-xs text-muted-foreground">Мгновенные уведомления о сообщениях</p>
              </div>
              <Switch
                checked={preferences.push.messages}
                onCheckedChange={(checked) => handleToggle('push', 'messages', checked)}
                disabled={isSaving}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

