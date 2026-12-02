'use client'

import { matchingAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ListSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { Bell } from 'lucide-react'
import { InvitationCard } from '@/components/invitations/invitation-card'

interface Invitation {
  id: string
  vacancyTitle: string
  companyName: string
  message: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
  selfAssessmentCard?: {
    id: string
    status: 'SENT_TO_CANDIDATE' | 'COMPLETED'
    sentToCandidateAt?: string | null
    completedAt?: string | null
    items: Array<{
      id: string
      name: string
      description?: string
      category: string
      candidateHasExperience?: boolean
    }>
  }
}

export default function CandidateInvitationsPage() {
  const { toast } = useToast()
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    fetchInvitations()
  }, [])

  const fetchInvitations = async () => {
    setIsLoading(true)
    setLoadFailed(false)
    if (!isDemoMode()) {
      try {
        const { data } = await matchingAPI.getCandidateInvitations()
        if (!data.success) throw new Error(data.message)
        setInvitations(data.data)
      } catch {
        setLoadFailed(true)
        toast({ title: 'Не удалось загрузить приглашения', variant: 'destructive' })
      } finally {
        setIsLoading(false)
      }
      return
    }
    setTimeout(() => {
      setInvitations([
        {
          id: '1',
          vacancyTitle: 'Senior Frontend Developer',
          companyName: 'ТехноПрогресс',
          message: 'Здравствуйте! Мы просмотрели ваше резюме и были впечатлены вашим опытом...',
          status: 'pending',
          createdAt: '2023-11-15T10:00:00Z',
          selfAssessmentCard: {
            id: 'card-1',
            status: 'SENT_TO_CANDIDATE',
            items: [
              {
                id: 'item-1',
                name: 'JavaScript',
                description: 'Опыт разработки на JavaScript',
                category: 'hardSkill',
              },
              {
                id: 'item-2',
                name: 'React',
                description: 'Разработка пользовательских интерфейсов',
                category: 'hardSkill',
              },
              {
                id: 'item-3',
                name: 'Работа в команде',
                description: 'Опыт совместной разработки',
                category: 'softSkill',
              },
            ]
          }
        },
        {
          id: '2',
          vacancyTitle: 'React Developer',
          companyName: 'Инновация Софт',
          message: 'Приглашаем вас на собеседование...',
          status: 'accepted',
          createdAt: '2023-11-14T15:30:00Z'
        },
        {
          id: '3',
          vacancyTitle: 'Full Stack Developer',
          companyName: 'Цифровые Решения',
          message: 'Здравствуйте! После анализа вашего резюме мы хотели бы предложить вам заполнить карту самооценки...',
          status: 'pending',
          createdAt: '2023-11-16T09:15:00Z',
          selfAssessmentCard: {
            id: 'card-2',
            status: 'COMPLETED',
            items: [
              {
                id: 'item-4',
                name: 'Разработка REST API',
                description: 'Опыт проектирования и разработки RESTful API',
                category: 'hardSkill',
                candidateHasExperience: true,
              },
              {
                id: 'item-5',
                name: 'Работа с базами данных',
                description: 'Опыт проектирования схем БД и оптимизации запросов',
                category: 'hardSkill',
                candidateHasExperience: true,
              },
              {
                id: 'item-6',
                name: 'Анализ бизнес-процессов',
                description: 'Умение анализировать и оптимизировать бизнес-процессы',
                category: 'softSkill',
                candidateHasExperience: true,
              },
              {
                id: 'item-7',
                name: 'Управление проектами',
                description: 'Опыт управления разработкой и координации команды',
                category: 'softSkill',
                candidateHasExperience: true,
              },
              {
                id: 'item-8',
                name: 'CI/CD',
                description: 'Настройка и поддержка процессов непрерывной интеграции и доставки',
                category: 'hardSkill',
                candidateHasExperience: true,
              }
            ]
          }
        }
      ])
      setIsLoading(false)
    }, 1000)
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-bold tracking-tight">Приглашения</h1>
          <p className="text-muted-foreground mt-1">
            Приглашения от работодателей
          </p>
        </DashboardPageHeader>

        {isLoading ? (
          <ListSkeleton count={3} />
        ) : loadFailed ? (
          <Card>
            <CardContent className="space-y-3 pt-6">
              <p role="alert">Не удалось загрузить приглашения.</p>
              <Button onClick={fetchInvitations}>Повторить</Button>
            </CardContent>
          </Card>
        ) : invitations.length > 0 ? (
          <div className="space-y-6">
            {[
              { title: 'Требуют ответа', items: invitations.filter((item) => item.status === 'pending') },
              { title: 'Архив', items: invitations.filter((item) => item.status !== 'pending') },
            ].filter(({ items }) => items.length > 0).map(({ title, items }) => (
              <Card key={title} className={styles.listFrame}>
                <CardHeader><CardTitle>{title} ({items.length})</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {items.map((invitation) => <InvitationCard key={invitation.id} invitation={invitation} />)}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Мои приглашения</CardTitle>
              <CardDescription>
                Приглашения на собеседование от работодателей
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={Bell}
                title="Нет приглашений"
                description="Приглашения появятся здесь, когда работодатели ответят на ваши отклики. Откликайтесь на интересные вакансии, чтобы получать приглашения на собеседования."
                action={{
                  label: "Просмотреть доступные вакансии",
                  href: "/candidate/matches"
                }}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}

