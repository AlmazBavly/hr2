'use client'

import Link from 'next/link'
import { Bell, Search, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MobileNav } from './mobile-nav'
import { useAuthStore } from '@/store/auth'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface HeaderProps {
  userType: 'candidate' | 'employer'
}

export function Header({ userType }: HeaderProps) {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const handleLogout = () => {
    logout()
    window.location.href = '/'
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

  const userInitials = user?.name ? getInitials(user.name) : 'U'

  return (
    <header className="flex h-16 shrink-0 items-center border-b border-border bg-card px-4 md:px-6">
      <div className="flex items-center md:hidden"><MobileNav userType={userType} /></div>
      <div className="flex-1 flex justify-center md:justify-start">
        <Button asChild variant="ghost">
          <Link href={`/${userType}/matches`}>
            <Search className="h-4 w-4" />
            {userType === 'candidate' ? 'Поиск вакансий' : 'Поиск кандидатов'}
          </Link>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        {userType === 'candidate' && (
          <Button asChild variant="ghost" size="icon">
            <Link href="/candidate/invitations" aria-label="Приглашения">
              <Bell className="h-5 w-5" />
            </Link>
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{user?.name || 'Пользователь'}</span>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={userType === 'candidate' ? '/candidate/profile' : '/employer/profile'}>
                <User className="mr-2 h-4 w-4" />
                <span>Профиль</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              Выйти
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

    </header>
  )
}
