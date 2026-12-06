'use client'

import styles from './Dashboard.module.css'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth'
import { Header } from './header'
import { Sidebar } from './sidebar'
import { isDemoMode, loginAsTestUser } from '@/lib/test-auth'
import { userAPI } from '@/lib/api-client'

interface DashboardLayoutProps {
  userType: 'candidate' | 'employer'
  children: React.ReactNode
}

export function DashboardLayout({ userType, children }: DashboardLayoutProps) {
  const router = useRouter()
  const { user, setUser } = useAuthStore()
  const [sessionError, setSessionError] = useState(false)

  useEffect(() => {
    if (user) {
      if (user.userType !== userType) router.replace(`/${user.userType}/dashboard`)
      return
    }

    const loginPath = `/auth/${userType}/login`
    if (isDemoMode()) {
      const role = localStorage.getItem('demo-user-type')
      if (role === 'candidate' || role === 'employer') {
        loginAsTestUser(role)
        return
      }
    }

    const token = localStorage.getItem('token')
    if (!token || token === 'demo-token-no-auth') {
      router.replace(loginPath)
      return
    }

    let active = true
    userAPI.getCurrentUser().then(({ data: { data } }) => {
      if (!active || !localStorage.getItem('token')) return
      setUser({
        id: data.id,
        email: data.email,
        userType: data.userType.toLowerCase(),
        name: data.candidateProfile?.fullName ?? data.employerProfile?.companyName ?? '',
      })
    }).catch((error) => {
      if (!active) return
      if (error.response?.status === 401 && !localStorage.getItem('token')) router.replace(loginPath)
      else setSessionError(true)
    })

    return () => { active = false }
  }, [router, setUser, user, userType])

  if (sessionError && !user) {
    return <p role="alert" className="p-6">Не удалось загрузить сессию. Обновите страницу.</p>
  }

  if (user?.userType !== userType) return null

  return (
    <div className={`${styles.theme} flex h-dvh bg-background text-foreground`}>
      <div className="hidden md:block">
        <Sidebar userType={userType} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header userType={userType} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
