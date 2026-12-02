'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { EmployerProfileSection } from '@/components/settings/employer-profile-section'
import { useAuthStore } from '@/store/auth'
import { isDemoMode } from '@/lib/test-auth'
import { userAPI } from '@/lib/api-client'
import { toast } from '@/components/ui/toast'

export default function EmployerProfilePage() {
  const user = useAuthStore((state) => state.user)
  const [profileData, setProfileData] = useState({
    logoUrl: '',
    companyName: user?.name || '',
    contactName: '',
    email: user?.email || '',
    websiteUrl: '',
    industry: '',
    size: '',
    description: '',
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let active = true
    const profileRequest = isDemoMode()
      ? Promise.resolve({ companyName: user.name, email: user.email })
      : userAPI.getCurrentUser().then(({ data: { data } }) => {
        const profile = data.employerProfile
        return {
          email: data.email,
          logoUrl: profile?.logoUrl ?? '',
          companyName: profile?.companyName ?? '',
          contactName: profile?.contactName ?? '',
          websiteUrl: profile?.websiteUrl ?? '',
          industry: profile?.industry ?? '',
          size: profile?.size ?? '',
          description: profile?.description ?? '',
        }
      })
    profileRequest.then((profile) => {
      if (active) setProfileData((previous) => ({ ...previous, ...profile }))
    }).catch(() => {
      if (active) toast({ title: 'Ошибка загрузки профиля', variant: 'destructive' })
    }).finally(() => { if (active) setIsLoading(false) })

    return () => { active = false }
  }, [user])

  const handleProfileSave = async (data: Partial<typeof profileData>) => {
    const { email, ...profile } = data
    if (isDemoMode()) {
      setProfileData((previous) => ({ ...previous, ...data }))
      return
    }

    if (Object.keys(profile).length > 0) await userAPI.updateProfile(profile)
    if (email && email !== profileData.email) await userAPI.updateUser({ email })
    setProfileData((previous) => ({ ...previous, ...data }))
  }

  if (isLoading) {
    return (
      <DashboardLayout userType="employer">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className={`${styles.emptyState} text-center`}>
            <p className="text-muted-foreground">Загрузка профиля...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-bold tracking-tight">Профиль компании</h1>
          <p className="text-muted-foreground mt-1">
            Управление информацией о компании
          </p>
        </DashboardPageHeader>

        <EmployerProfileSection
          initialData={profileData}
          onSave={handleProfileSave}
        />
      </div>
    </DashboardLayout>
  )
}

