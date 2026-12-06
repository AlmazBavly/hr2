'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Building, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Mail,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react'
import Link from 'next/link'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { matchingAPI, getApiErrorMessage } from '@/lib/api-client'

interface Invitation {
  id: string
  matchId: string
  vacancyId: string
  vacancyTitle: string
  companyName: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
  vacancy: {
    id: string
    title: string
    description: string
    location: string
    employmentType: string
    salary: {
      min: number
      max: number
      currency: string
    }
  }
}

export default function InvitationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [invitation, setInvitation] = useState<Invitation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    fetchInvitation()
  }, [params.id])

  const fetchInvitation = async () => {
    setIsLoading(true)
    try {
      if (!isDemoMode()) {
        const { data } = await matchingAPI.getCandidateInvitations()
        if (!data.success) throw new Error(data.message)
        setInvitation(data.data.find((item: Invitation) => item.id === params.id) ?? null)
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        const mockInvitation: Invitation = {
          id: params.id as string,
          matchId: 'm1',
          vacancyId: 'v1',
          vacancyTitle: 'Senior Frontend Developer',
          companyName: 'ТехноПрогресс',
          message: 'Здравствуйте! Мы просмотрели ваше резюме и были впечатлены вашим опытом работы с React и TypeScript. Мы хотели бы пригласить вас на собеседование на позицию Senior Frontend Developer.',
          status: 'pending',
          createdAt: '2023-11-15T10:00:00Z',
          vacancy: {
            id: 'v1',
            title: 'Senior Frontend Developer',
            description: 'Мы ищем опытного frontend разработчика для работы над современными веб-приложениями.',
            location: 'Москва (удаленно)',
            employmentType: 'Полный рабочий день',
            salary: {
              min: 150000,
              max: 200000,
              currency: 'RUB'
            }
          }
        }
        setInvitation(mockInvitation)
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось загрузить приглашение'),
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  const handleResponse = async (accepted: boolean) => {
    setIsUpdating(true)
    try {
      const { data } = await matchingAPI.updateInvitationStatus(String(params.id), accepted ? 'accepted' : 'rejected')
      if (!data.success) throw new Error(data.message)
      setInvitation(prev => prev ? { ...prev, status: accepted ? 'accepted' : 'rejected' } : null)
      toast({
        title: accepted ? 'Приглашение принято' : 'Приглашение отклонено',
        description: accepted 
          ? 'Вы приняли приглашение на собеседование' 
          : 'Вы отклонили приглашение',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось отправить ответ'),
        variant: 'destructive',
      })
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </DashboardLayout>
    )
  }

  if (!invitation) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className={`${styles.emptyState} text-center`}>
            <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">Приглашение не найдено</h3>
            <p className="text-muted-foreground mb-6">
              Приглашение с указанным ID не существует
            </p>
            <Link href="/candidate/invitations">
              <Button variant="outline">Вернуться к списку приглашений</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex items-center gap-4">
          <Link href="/candidate/invitations">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">Приглашение на собеседование</h1>
              {invitation.status === 'pending' && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Ожидает ответа
                </Badge>
              )}
              {invitation.status === 'accepted' && (
                <Badge className="bg-green-500/10 text-green-500 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Принято
                </Badge>
              )}
              {invitation.status === 'rejected' && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <XCircle className="h-3 w-3" />
                  Отклонено
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">
              От компании {invitation.companyName}
            </p>
          </div>
        </DashboardPageHeader>

        {invitation.status === 'pending' && (
          <div className="flex gap-4">
            <Button
              onClick={() => handleResponse(true)}
              disabled={isUpdating}
              className="bg-green-500 hover:bg-green-600"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Принять приглашение
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleResponse(false)}
              disabled={isUpdating}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Отклонить приглашение
            </Button>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Сообщение от работодателя</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-line">{invitation.message}</p>
            <div className="mt-4 text-sm text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Получено: {new Date(invitation.createdAt).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Вакансия</CardTitle>
            <CardDescription>{invitation.vacancy.title}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">{invitation.vacancy.description}</p>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Местоположение:</span>
                <span className="font-medium">{invitation.vacancy.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Тип занятости:</span>
                <span className="font-medium">{invitation.vacancy.employmentType}</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Зарплата:</span>
                <span className="font-medium">
                  {invitation.vacancy.salary.min.toLocaleString()} - {invitation.vacancy.salary.max.toLocaleString()} {invitation.vacancy.salary.currency}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

