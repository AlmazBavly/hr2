'use client'

import { matchingAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import type { VacancyMatch } from '@/types/matching'
import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import { CandidateCardProfile } from '@/components/matching/candidate-card-profile'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, Mail, FileText, Bookmark, Calendar, CheckCircle2, Clock, Send } from 'lucide-react'
import Link from 'next/link'

interface CandidateInPool {
  id: string
  name: string
  vacancyTitle: string
  score: number
  status: 'invited' | 'card_sent' | 'ready_for_interview' | 'bookmarked'
  statusDetails?: {
    invitedAt?: string
    cardSentAt?: string
    cardCompletedAt?: string
    bookmarkedAt?: string
  }
  skills: string[]
  experience: string
}

export default function EmployerCandidatesPage() {
  const { toast } = useToast()
  const [candidates, setCandidates] = useState<CandidateInPool[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    setIsLoading(true)
    if (!isDemoMode()) {
      try {
        const { data } = await matchingAPI.getEmployerMatches()
        if (!data.success) throw new Error(data.message)
        const matches: VacancyMatch[] = data.data
        const pool: CandidateInPool[] = []
        for (const match of matches) {
          const invitation = match.invitations?.find(({ status }) => status !== 'REJECTED')
          const card = match.selfAssessmentCard
          const status = invitation ? 'invited'
            : card?.status === 'COMPLETED' ? 'ready_for_interview'
            : card?.status === 'SENT_TO_CANDIDATE' ? 'card_sent'
            : match.employerInterested ? 'bookmarked'
            : null
          if (!status) continue

          pool.push({
            id: match.id,
            name: match.resume.candidate?.fullName ?? match.resume.title,
            vacancyTitle: match.vacancy?.title ?? '',
            score: match.score,
            status,
            statusDetails: { invitedAt: invitation?.createdAt, cardSentAt: card?.sentToCandidateAt },
            skills: match.resume.skills.map(({ name }) => name),
            experience: match.resume.experiences.map(({ position }) => position).join(', '),
          })
        }
        setCandidates(pool)
      } catch {
        toast({ title: 'Не удалось загрузить кандидатов', variant: 'destructive' })
      } finally {
        setIsLoading(false)
      }
      return
    }
    setTimeout(() => {
      setCandidates([
        {
          id: '1',
          name: 'Алексей Петров',
          vacancyTitle: 'Frontend Developer',
          score: 3.9,
          status: 'invited',
          statusDetails: {
            invitedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
          },
          skills: ['React', 'TypeScript', 'Redux'],
          experience: '5 лет'
        },
        {
          id: '2',
          name: 'Елена Смирнова',
          vacancyTitle: 'Frontend Developer',
          score: 3.7,
          status: 'card_sent',
          statusDetails: {
            cardSentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
          },
          skills: ['React', 'JavaScript', 'SCSS'],
          experience: '3 года'
        },
        {
          id: '3',
          name: 'Дмитрий Иванов',
          vacancyTitle: 'Backend Developer',
          score: 3.8,
          status: 'ready_for_interview',
          statusDetails: {
            cardCompletedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
          },
          skills: ['Node.js', 'Express', 'MongoDB'],
          experience: '4 года'
        },
        {
          id: '4',
          name: 'Мария Козлова',
          vacancyTitle: 'UX/UI Designer',
          score: 3.6,
          status: 'bookmarked',
          statusDetails: {
            bookmarkedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
          },
          skills: ['Figma', 'Adobe XD', 'User Research'],
          experience: '2 года'
        }
      ])
      setIsLoading(false)
    }, 1000)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'invited':
        return (
          <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800">
            <Mail className="h-3 w-3 mr-1" />
            Приглашен на собеседование
          </Badge>
        )
      case 'card_sent':
        return (
          <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800">
            <FileText className="h-3 w-3 mr-1" />
            Направлены вопросы для самооценки
          </Badge>
        )
      case 'ready_for_interview':
        return (
          <Badge className="bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Готов к собеседованию
          </Badge>
        )
      case 'bookmarked':
        return (
          <Badge className="bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800">
            <Bookmark className="h-3 w-3 mr-1" />
            В закладках
          </Badge>
        )
      default:
        return null
    }
  }

  const getStatusDescription = (candidate: CandidateInPool) => {
    switch (candidate.status) {
      case 'invited':
        const invitedDate = candidate.statusDetails?.invitedAt 
          ? new Date(candidate.statusDetails.invitedAt)
          : null
        return invitedDate 
          ? `Приглашение отправлено ${invitedDate.toLocaleDateString('ru-RU')}`
          : 'Приглашен на собеседование'
      case 'card_sent':
        const sentDate = candidate.statusDetails?.cardSentAt
          ? new Date(candidate.statusDetails.cardSentAt)
          : null
        return sentDate
          ? `Вопросы отправлены ${sentDate.toLocaleDateString('ru-RU')}`
          : 'Вопросы для самооценки отправлены'
      case 'ready_for_interview':
        return 'Кандидат заполнил карту самооценки и готов к собеседованию'
      case 'bookmarked':
        const bookmarkedDate = candidate.statusDetails?.bookmarkedAt
          ? new Date(candidate.statusDetails.bookmarkedAt)
          : null
        return bookmarkedDate
          ? `Добавлен в закладки ${bookmarkedDate.toLocaleDateString('ru-RU')}`
          : 'Сохранен для будущей работы'
      default:
        return ''
    }
  }

  const filteredCandidates = statusFilter === 'all' 
    ? candidates 
    : candidates.filter(c => c.status === statusFilter)

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Мой пул кандидатов</h1>
            <p className="text-muted-foreground mt-1">
              Кандидаты, с которыми вы ведете работу
            </p>
          </div>
        </DashboardPageHeader>

        <Card className={styles.listFrame}>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Кандидаты в работе</CardTitle>
                <CardDescription>
                  Управление кандидатами на разных этапах процесса найма
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  aria-pressed={statusFilter === 'all'}
                  variant={statusFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                >
                  Все
                </Button>
                <Button
                  aria-pressed={statusFilter === 'invited'}
                  variant={statusFilter === 'invited' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('invited')}
                >
                  Приглашены
                </Button>
                <Button
                  aria-pressed={statusFilter === 'card_sent'}
                  variant={statusFilter === 'card_sent' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('card_sent')}
                >
                  Вопросы отправлены
                </Button>
                <Button
                  aria-pressed={statusFilter === 'ready_for_interview'}
                  variant={statusFilter === 'ready_for_interview' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('ready_for_interview')}
                >
                  Готовы к собеседованию
                </Button>
                <Button
                  aria-pressed={statusFilter === 'bookmarked'}
                  variant={statusFilter === 'bookmarked' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('bookmarked')}
                >
                  В закладках
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[400px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredCandidates.length > 0 ? (
              <div className="space-y-4">
                {filteredCandidates.map((candidate) => (
                  <Card key={candidate.id} className={`${styles.recordCard} p-4 sm:p-5`}>
                    <CandidateCardProfile
                      name={candidate.name}
                      vacancy={candidate.vacancyTitle}
                      skills={candidate.skills}
                      score={<Badge variant="outline">Оценка: {candidate.score}</Badge>}
                      status={
                        <div className="flex flex-wrap items-center gap-2">
                          {getStatusBadge(candidate.status)}
                          <span className="text-muted-foreground">{getStatusDescription(candidate)}</span>
                        </div>
                      }
                    />
                    <div className="mt-4 flex justify-end">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/employer/matches/${candidate.id}`}>
                          {candidate.status === 'ready_for_interview' ? 'Открыть для приглашения' : 'Подробнее'}
                        </Link>
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className={`${styles.emptyState} flex min-h-52 flex-col items-center justify-center text-center`}>
                <Users className="h-10 w-10 text-muted-foreground mb-4" />
                <h3 className="font-medium mb-1">Нет кандидатов</h3>
                <p className="text-sm text-muted-foreground">
                  {statusFilter === 'all'
                    ? 'В вашем пуле пока нет кандидатов'
                    : 'Нет кандидатов с выбранным статусом'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

