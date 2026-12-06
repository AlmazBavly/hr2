'use client'

import styles from './Dashboard.module.css'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  Home, User, Briefcase, FileText, Settings, LogOut,
  Users, Bell, Search, BarChart
} from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { isDemoMode, logoutDemo } from '@/lib/test-auth'

interface SidebarProps {
  userType: 'candidate' | 'employer'
}

interface SidebarItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number // Количество новых элементов (для приглашений)
}

export function Sidebar({ userType }: SidebarProps) {
  const pathname = usePathname()
  const logout = useAuthStore((state) => state.logout)

  const candidateItems: SidebarItem[] = [
    // PRIMARY (основные)
    {
      title: 'Главная',
      href: '/candidate/dashboard',
      icon: Home,
    },
    {
      title: 'Мои резюме',
      href: '/candidate/resumes',
      icon: FileText,
    },
    {
      title: 'Подходящие вакансии',
      href: '/candidate/matches',
      icon: Search,
    },
    // SECONDARY
    {
      title: 'Приглашения',
      href: '/candidate/invitations',
      icon: Bell,

    },
    {
      title: 'Просмотры резюме',
      href: '/candidate/views',
      icon: BarChart,
    },
    // ACCOUNT
    {
      title: 'Мой профиль',
      href: '/candidate/profile',
      icon: User,
    },
    {
      title: 'Настройки',
      href: '/candidate/settings',
      icon: Settings,
    },
  ]

  const employerItems: SidebarItem[] = [
    // PRIMARY (основные)
    {
      title: 'Главная',
      href: '/employer/dashboard',
      icon: Home,
    },
    {
      title: 'Мои вакансии',
      href: '/employer/vacancies',
      icon: FileText,
    },
    {
      title: 'Топ совпадения',
      href: '/employer/matches',
      icon: Search,
    },
    // SECONDARY
    {
      title: 'Мой пул кандидатов',
      href: '/employer/candidates',
      icon: Users,
    },
    {
      title: 'Аналитика',
      href: '/employer/analytics',
      icon: BarChart,
    },
    // ACCOUNT
    {
      title: 'Профиль компании',
      href: '/employer/profile',
      icon: Briefcase,
    },
    {
      title: 'Настройки',
      href: '/employer/settings',
      icon: Settings,
    },
  ]

  const items = userType === 'candidate' ? candidateItems : employerItems

  const handleLogout = () => {
    // Если в демо-режиме, используем специальную функцию выхода
    if (isDemoMode()) {
      logoutDemo()
    } else {
      logout()
    }
    window.location.href = '/'
  }

  return (
    <div className={`${styles.navigation} flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar`}>
      <div className="flex items-center p-6">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
          <span className="text-lg font-bold">HR</span>
        </div>
        <span className={`${styles.brand} ml-2 text-xl font-bold`}>TalentMatch</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-4">
        <ul className="space-y-1">
          {items.map((item, index) => {
            // Разделитель между PRIMARY и SECONDARY
            const showDivider = userType === 'candidate' && index === 3 || userType === 'employer' && index === 3
            
            return (
              <li key={item.href}>
                {showDivider && (
                  <div className="h-px bg-sidebar-border my-2 mx-4" />
                )}
                <Link href={item.href} className="block rounded-lg" aria-current={pathname === item.href ? 'page' : undefined}>
                  <div
                    className={cn(
                      'flex items-center justify-between rounded-lg px-4 py-3 transition-colors',
                      pathname === item.href
                        ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent'
                    )}
                  >
                    <div className="flex items-center">
                      <item.icon className="w-5 h-5 mr-3" />
                      <span className="text-sm font-medium">{item.title}</span>
                    </div>
                    {item.badge && item.badge > 0 && (
                      <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-destructive text-destructive-foreground text-xs font-semibold">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-auto border-t border-sidebar-border p-4">
        <button
          onClick={handleLogout}
          className="flex items-center py-3 px-4 w-full rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          aria-label="Выйти из аккаунта"
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="text-sm font-medium">Выйти</span>
        </button>
      </div>
    </div>
  )
}
