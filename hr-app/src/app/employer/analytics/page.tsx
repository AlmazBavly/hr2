'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { AnalyticsBars, AnalyticsMetrics, formatCount } from '@/components/dashboard/analytics'
import { AnalyticsTrend, PeriodPicker, selectAnalyticsPeriod, type AnalyticsPeriod } from '@/components/dashboard/analytics-trend'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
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

const columns = [
  ['matches', 'Совпадения'],
  ['interested', 'Заинтересовались'],
  ['invitations', 'Приглашения'],
  ['accepted', 'Приняты'],
  ['pending', 'Без ответа'],
  ['rejected', 'Отклонены'],
  ['awaitingAssessment', 'Ждём самооценку'],
  ['completedAssessment', 'Самооценка заполнена'],
] as const satisfies readonly [keyof VacancyStats, string][]

const demoStats: VacancyStats[] = [
  { id: '1', title: 'Frontend Developer', matches: 8, interested: 5, invitations: 4, accepted: 2, pending: 1, rejected: 1, awaitingAssessment: 1, completedAssessment: 2 },
  { id: '2', title: 'Backend Developer', matches: 6, interested: 3, invitations: 2, accepted: 1, pending: 1, rejected: 0, awaitingAssessment: 1, completedAssessment: 1 },
]

type InvitationEvent = NonNullable<VacancyMatch['invitations']>[number]

const demoInvitations: InvitationEvent[] = [
  { id: '1', status: 'ACCEPTED', createdAt: '2026-12-05T10:00:00' },
  { id: '2', status: 'ACCEPTED', createdAt: '2026-12-03T10:00:00' },
  { id: '3', status: 'PENDING', createdAt: '2026-12-03T12:00:00' },
  { id: '4', status: 'PENDING', createdAt: '2026-12-01T10:00:00' },
  { id: '5', status: 'REJECTED', createdAt: '2026-11-29T10:00:00' },
  { id: '6', status: 'ACCEPTED', createdAt: '2026-11-22T10:00:00' },
]

const tabLabels = [
  ['overview', 'Обзор'],
  ['invitations', 'Приглашения'],
  ['vacancies', 'По вакансиям'],
] as const
const demoDate = new Date(demoInvitations[0].createdAt)

export default function EmployerAnalyticsPage() {
  const user = useAuthStore((state) => state.user)
  const [stats, setStats] = useState<{ vacancies: VacancyStats[]; invitations: InvitationEvent[] }>({ vacancies: [], invitations: [] })
  const [period, setPeriod] = useState<AnalyticsPeriod>(7)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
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
        const invitationEvents: InvitationEvent[] = []
        for (const match of matches.data as VacancyMatch[]) {
          const row = byVacancy.get(match.vacancyId)
          if (!row) continue
          row.matches += 1
          row.interested += Number(match.candidateInterested)
          invitationEvents.push(...(match.invitations ?? []))
          row.invitations += match.invitations?.length ?? 0
          for (const { status } of match.invitations ?? []) {
            row.accepted += Number(status === 'ACCEPTED')
            row.pending += Number(status === 'PENDING')
            row.rejected += Number(status === 'REJECTED')
          }
          row.awaitingAssessment += Number(match.selfAssessmentCard?.status === 'SENT_TO_CANDIDATE')
          row.completedAssessment += Number(match.selfAssessmentCard?.status === 'COMPLETED')
        }
        setStats({ vacancies: [...byVacancy.values()], invitations: invitationEvents })
      })
      .catch(() => { if (active) setError(true) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [attempt, demo, user?.id, user?.userType])

  const rows = demo ? demoStats : stats.vacancies
  const total = (key: 'matches' | 'invitations' | 'accepted') =>
    rows.reduce((sum, vacancy) => sum + vacancy[key], 0)
  const { days, rows: periodInvitations } = selectAnalyticsPeriod(
    demo ? demoInvitations : stats.invitations,
    ({ createdAt }) => createdAt,
    period,
    demo ? demoDate : new Date(),
  )
  const statuses = [
    { label: 'Приняты', value: periodInvitations.filter(({ status }) => status === 'ACCEPTED').length, highlight: true },
    { label: 'Без ответа', value: periodInvitations.filter(({ status }) => status === 'PENDING').length },
    { label: 'Отклонены', value: periodInvitations.filter(({ status }) => status === 'REJECTED').length },
  ]
  const otherStatuses = periodInvitations.length - statuses.reduce((sum, { value }) => sum + value, 0)
  if (otherStatuses > 0) statuses.push({ label: 'Прочие статусы', value: otherStatuses })

  const invitationTrend = (
    <div className={`${styles.panel} space-y-5 p-4 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Отправленные приглашения</h2>
          <p className="mt-1 text-sm text-muted-foreground">Приглашения по дням для текущих совпадений</p>
        </div>
        <PeriodPicker value={period} onChange={setPeriod} />
      </div>
      {periodInvitations.length > 0 ? (
        <AnalyticsTrend key={period} days={days} label="Отправленные приглашения по дням" />
      ) : (
        <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground" role="status">За выбранный период приглашений нет</p>
      )}
    </div>
  )

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-7xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-semibold tracking-tight">Аналитика вакансий</h1>
          <p className="mt-1 text-muted-foreground">
            {demo ? 'Демонстрационные данные' : 'Текущие совпадения с активными резюме'}
          </p>
        </DashboardPageHeader>
        {!demo && loading && <p role="status" className={styles.emptyState}>Загрузка аналитики…</p>}
        {!demo && error && (
          <div className={`${styles.emptyState} space-y-3`}>
            <p role="alert">Не удалось загрузить аналитику</p>
            <Button variant="outline" onClick={() => {
              setError(false)
              setLoading(true)
              setAttempt((value) => value + 1)
            }}>Повторить</Button>
          </div>
        )}
        {!demo && !loading && !error && rows.length === 0 && (
          <div className={styles.emptyState}>
            <Link href="/employer/vacancies/new" className="text-primary underline">Создать первую вакансию</Link>
          </div>
        )}
        {(demo || (!loading && !error)) && rows.length > 0 && (
          <Tabs defaultValue="overview" className="gap-5">
            <TabsList aria-label="Разделы аналитики" className="h-auto max-w-full justify-start gap-1 overflow-x-auto bg-transparent p-0">
              {tabLabels.map(([value, label]) => (
                <TabsTrigger key={value} value={value} className="min-h-11 px-3 data-[state=active]:border-border data-[state=active]:bg-card data-[state=active]:text-primary">
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="overview" className="space-y-5">
              <AnalyticsMetrics items={[
                { label: 'Текущие совпадения', value: total('matches') },
                { label: 'Всего приглашений', value: total('invitations') },
                { label: 'Всего принятых', value: total('accepted') },
              ]} />
              {invitationTrend}
            </TabsContent>
            <TabsContent value="invitations" className="space-y-5">
              {invitationTrend}
              <div className={`${styles.panel} space-y-4 p-4 sm:p-5`}>
                <div>
                  <h2 className="text-lg font-semibold">Ответы на приглашения</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Текущий статус приглашений, отправленных за выбранный период</p>
                </div>
                {periodInvitations.length > 0 ? (
                  <AnalyticsBars items={statuses} maximum={periodInvitations.length} />
                ) : (
                  <p className="text-sm text-muted-foreground">Нет приглашений в выбранном периоде</p>
                )}
              </div>
            </TabsContent>
            <TabsContent value="vacancies">
              <div className={styles.panel}>
                <h2 id="vacancy-breakdown" className="border-b border-border p-4 text-lg font-semibold sm:px-5">По вакансиям</h2>
                <div role="region" aria-labelledby="vacancy-breakdown" tabIndex={0} className="overflow-x-auto rounded-b-xl focus-visible:outline-2 focus-visible:outline-primary">
                  <table className="w-full min-w-[54rem] text-sm">
                    <thead className="bg-muted text-muted-foreground">
                      <tr>
                        <th scope="col" className="p-3 text-left font-medium sm:px-5">Вакансия</th>
                        {columns.map(([key, label]) => <th key={key} scope="col" className="p-3 text-right font-medium">{label}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((vacancy) => (
                        <tr key={vacancy.id} className="border-t border-border">
                          <th scope="row" className="min-w-40 break-words p-3 text-left font-medium sm:px-5">
                            {demo ? vacancy.title : <Link className="text-primary underline underline-offset-2" href={`/employer/vacancies/${vacancy.id}`}>{vacancy.title}</Link>}
                          </th>
                          {columns.map(([key]) => <td key={key} className="p-3 text-right tabular-nums">{formatCount(vacancy[key])}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  )
}
