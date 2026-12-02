'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { matchingAPI, vacancyAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useAuthStore } from '@/store/auth'
import type { VacancyMatch } from '@/types/matching'
import type { Vacancy } from '@/types/vacancy'

interface VacancyStats {
  id: string
  title: string
  matches: number
  interested: number
  invitations: number
  accepted: number
  pending: number
  rejected: number
  awaitingAssessment: number
  completedAssessment: number
}

export default function EmployerAnalyticsPage() {
  const user = useAuthStore((state) => state.user)
  const [stats, setStats] = useState<VacancyStats[]>([])
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const demo = !!user && isDemoMode()

  useEffect(() => {
    if (user?.userType !== 'employer' || demo) return

    let active = true
    Promise.all([vacancyAPI.getAllVacancies(), matchingAPI.getEmployerMatches()])
      .then(([{ data: vacancies }, { data: matches }]) => {
        if (!active) return
        if (!vacancies.success || !matches.success) throw new Error()
        const byVacancy = new Map<string, VacancyStats>()
        for (const vacancy of vacancies.data as Vacancy[]) {
          byVacancy.set(vacancy.id, {
            id: vacancy.id, title: vacancy.title, matches: 0, interested: 0, invitations: 0,
            accepted: 0, pending: 0, rejected: 0, awaitingAssessment: 0, completedAssessment: 0,
          })
        }
        for (const match of matches.data as VacancyMatch[]) {
          const row = byVacancy.get(match.vacancyId)
          if (!row) continue
          row.matches += 1
          row.interested += Number(match.candidateInterested)
          row.invitations += match.invitations?.length ?? 0
          for (const { status } of match.invitations ?? []) {
            row.accepted += Number(status === 'ACCEPTED')
            row.pending += Number(status === 'PENDING')
            row.rejected += Number(status === 'REJECTED')
          }
          row.awaitingAssessment += Number(match.selfAssessmentCard?.status === 'SENT_TO_CANDIDATE')
          row.completedAssessment += Number(match.selfAssessmentCard?.status === 'COMPLETED')
        }
        setStats([...byVacancy.values()])
      })
      .catch(() => { if (active) setError(true) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [demo, user?.userType])

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-bold tracking-tight">Аналитика вакансий</h1>
          <p className="mt-1 text-muted-foreground">Статистика по текущим совпадениям с активными резюме.</p>
        </DashboardPageHeader>
        {demo && <p className={`${styles.emptyState}`}>Статистика появится после публикации вакансии в аккаунте работодателя.</p>}
        {!demo && loading && <p role="status" className={`${styles.emptyState}`}>Загрузка аналитики…</p>}
        {error && <p role="alert" className={`${styles.emptyState}`}>Не удалось загрузить аналитику.</p>}
        {!demo && !loading && !error && stats.length === 0 && (
          <div className={`${styles.emptyState}`}>
            <Link href="/employer/vacancies/new" className="text-primary underline">Создать первую вакансию</Link>
          </div>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {stats.map((vacancy) => (
            <Card key={vacancy.id}>
              <CardHeader>
                <CardTitle><Link href={`/employer/vacancies/${vacancy.id}`}>{vacancy.title}</Link></CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
                  <dt>Совпадения</dt><dd>{vacancy.matches}</dd>
                  <dt>Заинтересованные кандидаты</dt><dd>{vacancy.interested}</dd>
                  <dt>Приглашения</dt><dd>{vacancy.invitations}</dd>
                  <dt>Принятые приглашения</dt><dd>{vacancy.accepted}</dd>
                  <dt>Приглашения без ответа</dt><dd>{vacancy.pending}</dd>
                  <dt>Отклонённые приглашения</dt><dd>{vacancy.rejected}</dd>
                  <dt>Самооценки в ожидании ответа</dt><dd>{vacancy.awaitingAssessment}</dd>
                  <dt>Заполненные самооценки</dt><dd>{vacancy.completedAssessment}</dd>
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
