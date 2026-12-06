'use client'

import Link from 'next/link'
import { isDemoMode } from '@/lib/test-auth'
import { useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CandidateProfileSection } from '@/components/settings/candidate-profile-section'
import { PasswordSettings } from '@/components/settings/password-settings'
import { TwoFactorAuth } from '@/components/settings/two-factor-auth'
import { NotificationSettings, type NotificationPreferences } from '@/components/settings/notification-settings'
import { GeneralSettings } from '@/components/settings/general-settings'
import { JobSearchSettings } from '@/components/settings/job-search-settings'
import { useAuthStore } from '@/store/auth'
import { userAPI, matchingAPI } from '@/lib/api-client'
import { toast } from '@/components/ui/toast'

export default function CandidateSettingsPage() {
  const user = useAuthStore((state) => state.user)
  const [profileData, setProfileData] = useState({
    avatarUrl: '',
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    bio: '',
    location: '',
  })
  const handleProfileSave = async (data: Partial<typeof profileData>) => {
    try {
      // API запрос на сохранение профиля
      await userAPI.updateProfile(data)
      setProfileData((prev) => ({ ...prev, ...data }))
    } catch (error) {
      throw error
    }
  }

  const handleAvatarUpload = async (file: File): Promise<string> => {
    try {
      // API запрос на загрузку аватара
      const formData = new FormData()
      formData.append('avatar', file)
      // const response = await userAPI.uploadAvatar(formData)
      // return response.data.avatarUrl
      return URL.createObjectURL(file) // Временное решение для демо
    } catch (error) {
      throw error
    }
  }

  const handlePasswordChange = async (oldPassword: string, newPassword: string) => {
    try {
      // API запрос на изменение пароля
      // await userAPI.changePassword({ oldPassword, newPassword })
    } catch (error) {
      throw error
    }
  }

  const handle2FAEnable = async (code: string) => {
    try {
      // API запрос на включение 2FA
      // await userAPI.enable2FA({ code })
    } catch (error) {
      throw error
    }
  }

  const handle2FADisable = async (code: string) => {
    try {
      // API запрос на выключение 2FA
      // await userAPI.disable2FA({ code })
    } catch (error) {
      throw error
    }
  }

  const handle2FAGenerateQr = async () => {
    try {
      // API запрос на генерацию QR-кода
      // const response = await userAPI.generate2FAQrCode()
      // return response.data
      return {
        qrCodeUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNmZmYiLz48L3N2Zz4=',
        secret: 'JBSWY3DPEHPK3PXP',
      }
    } catch (error) {
      throw error
    }
  }

  const handleNotificationPreferencesChange = async (preferences: NotificationPreferences) => {
    try {
      // API запрос на сохранение настроек уведомлений
      // await userAPI.updateNotificationPreferences(preferences)
    } catch (error) {
      throw error
    }
  }

  const handleLanguageChange = async (language: string) => {
    try {
      // API запрос на изменение языка
      // await userAPI.updateLanguage({ language })
    } catch (error) {
      throw error
    }
  }

  const handleVisibilityChange = async (visibility: 'public' | 'private') => {
    try {
      // API запрос на изменение видимости
      // await userAPI.updateProfileVisibility({ visibility })
    } catch (error) {
      throw error
    }
  }

  const handleEmailVerification = async () => {
    try {
      // API запрос на отправку кода подтверждения email
      // await userAPI.sendEmailVerificationCode()
    } catch (error) {
      throw error
    }
  }

  const handlePhoneVerification = async (phone: string) => {
    try {
      // API запрос на отправку кода подтверждения телефона
      // await userAPI.sendPhoneVerificationCode({ phone })
    } catch (error) {
      throw error
    }
  }

  if (user && !isDemoMode()) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <DashboardPageHeader className="flex items-center justify-between">
            <h1 className="text-3xl font-bold tracking-tight">Настройки аккаунта</h1>
            <Link className="font-medium text-primary underline underline-offset-4" href="/candidate/profile">Редактировать профиль</Link>
          </DashboardPageHeader>
          <PasswordSettings onPasswordChange={async (currentPassword, newPassword) => {
            try {
              await userAPI.updateUser({ currentPassword, newPassword })
            } catch (error) {
              const response = (error as { response?: { data?: { message?: string | string[] } } }).response
              const message = response?.data?.message
              throw new Error(Array.isArray(message) ? message.join(' ') : message ?? 'Не удалось изменить пароль')
            }
          }} />
        </div>
      </DashboardLayout>
    )
  }


  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-bold tracking-tight">Настройки</h1>
          <p className="text-muted-foreground mt-1">
            Управление настройками аккаунта и профиля
          </p>
        </DashboardPageHeader>

        <Tabs defaultValue="job-search">
          <TabsList aria-label="Разделы настроек">
            <TabsTrigger value="job-search">Поиск работы</TabsTrigger>
            <TabsTrigger value="security">Безопасность</TabsTrigger>
            <TabsTrigger value="notifications">Уведомления</TabsTrigger>
            <TabsTrigger value="general">Общие</TabsTrigger>
          </TabsList>

          <TabsContent value="job-search" className="space-y-4">
            <JobSearchSettings
              initialData={undefined}
              onSave={async (data) => {
                // API запрос на сохранение настроек поиска работы
                // await userAPI.updateJobSearchSettings(data)
              }}
            />
          </TabsContent>

          <TabsContent value="security" className="space-y-4">
            <PasswordSettings onPasswordChange={handlePasswordChange} />
            <TwoFactorAuth
              isEnabled={false}
              onEnable={handle2FAEnable}
              onDisable={handle2FADisable}
              onGenerateQrCode={handle2FAGenerateQr}
            />
          </TabsContent>

          <TabsContent value="notifications" className="space-y-4">
            <NotificationSettings
              initialPreferences={undefined}
              onPreferencesChange={handleNotificationPreferencesChange}
              userType="candidate"
            />
          </TabsContent>

          <TabsContent value="general" className="space-y-4">
            <GeneralSettings
              language="ru"
              profileVisibility="public"
              onLanguageChange={handleLanguageChange}
              onVisibilityChange={handleVisibilityChange}
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}

