'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import { AnalyticsMetrics } from '@/components/dashboard/analytics'
import { AnalyticsTrend, PeriodPicker, selectAnalyticsPeriod, type AnalyticsPeriod } from '@/components/dashboard/analytics-trend'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Button } from '@/components/ui/button'
import { matchingAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useAuthStore } from '@/store/auth'

interface View {
  id: string
  resumeId: string
  resumeTitle: string
  companyName: string
  viewedAt: string
  vacancyTitle?: string
}

const demoViews: View[] = [
  {
    id: '1',
    resumeId: 'r1',
    resumeTitle: 'Fullstack разработчик',
    companyName: 'ТехноПрогресс',
    viewedAt: '2023-11-15T10:30:00Z',
    vacancyTitle: 'Senior Frontend Developer'
  },
  {
    id: '2',
    resumeId: 'r1',
    resumeTitle: 'Fullstack разработчик',
    companyName: 'Инновация Софт',
    viewedAt: '2023-11-14T15:20:00Z',
    vacancyTitle: 'React Developer'
  },
  {
    id: '3',
    resumeId: 'r1',
    resumeTitle: 'Fullstack разработчик',
    companyName: 'ЦифраТех',
    viewedAt: '2023-11-13T09:15:00Z'
  },
  {
    id: '4',
    resumeId: 'r1',
    resumeTitle: 'Fullstack разработчик',
    companyName: 'ТехноПрогресс',
    viewedAt: '2023-11-04T11:00:00Z',
  },
]


const dateLabel = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' })
const demoDate = new Date(demoViews[0].viewedAt)

export default function CandidateViewsPage() {
  const user = useAuthStore((state) => state.user)
  const demo = !!user && isDemoMode()
  const [views, setViews] = useState<View[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [period, setPeriod] = useState<AnalyticsPeriod>(7)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    if (user?.userType !== 'candidate' || demo) return
    let active = true
    matchingAPI.getCandidateResumeViews()
      .then(({ data }) => {
        if (!Array.isArray(data.data)) throw new Error('Invalid resume views')
        if (active) setViews(data.data)
      })
      .catch(() => { if (active) setFailed(true) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [attempt, demo, user?.id, user?.userType])

  const allViews = demo ? demoViews : views
  const { days, rows } = selectAnalyticsPeriod(allViews, ({ viewedAt }) => viewedAt, period, demo ? demoDate : new Date())
  const history = showAll ? allViews : rows

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-7xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-semibold tracking-tight">Просмотры резюме</h1>
          <p className="mt-1 text-muted-foreground">
            {demo ? 'Демонстрационные данные' : 'Активность работодателей по вашим резюме'}
          </p>
        </DashboardPageHeader>
        {!demo && loading && <p role="status" className={styles.emptyState}>Загрузка просмотров…</p>}
        {!demo && failed && (
          <div className={`${styles.emptyState} space-y-3`}>
            <p role="alert">Не удалось загрузить историю просмотров</p>
            <Button variant="outline" onClick={() => {
              setFailed(false)
              setLoading(true)
              setAttempt((value) => value + 1)
            }}>Повторить</Button>
          </div>
        )}
        {(demo || (!loading && !failed)) && (
          allViews.length === 0 ? (
            <div className={`${styles.emptyState} space-y-1`}>
              <h2 className="font-semibold">Нет просмотров</h2>
              <p className="text-sm text-muted-foreground">Здесь появятся просмотры ваших резюме работодателями</p>
            </div>
          ) : (
            <>
              <div className={`${styles.panel} space-y-5 p-4 sm:p-6`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">Динамика просмотров</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Просмотры резюме по дням</p>
                  </div>
                  <PeriodPicker value={period} onChange={(value) => {
                    setPeriod(value)
                    setShowAll(false)
                  }} />
                </div>
                {rows.length > 0 ? (
                  <AnalyticsTrend key={period} days={days} label="Просмотры резюме по дням" />
                ) : (
                  <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground" role="status">За выбранный период просмотров нет</p>
                )}
              </div>
              <AnalyticsMetrics items={[
                { label: 'Просмотры за период', value: rows.length },
                { label: 'Компании', value: new Set(rows.map(({ companyName }) => companyName).filter(Boolean)).size },
                { label: 'Просмотренные резюме', value: new Set(rows.map(({ resumeId }) => resumeId)).size },
              ]} />
              <div className={styles.panel}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4 sm:px-5">
                  <h2 id="view-history" className="text-lg font-semibold">История просмотров</h2>
                  {rows.length < allViews.length && (
                    <Button type="button" variant="outline" aria-pressed={showAll} onClick={() => setShowAll((value) => !value)}>
                      Вся история
                    </Button>
                  )}
                </div>
                {history.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground sm:px-5">За выбранный период записей нет</p>
                ) : (
                  <div role="region" aria-labelledby="view-history" tabIndex={0} className="overflow-x-auto rounded-b-xl focus-visible:outline-2 focus-visible:outline-primary">
                    <table className="w-full min-w-[36rem] text-left text-sm">
                      <thead className="bg-muted text-muted-foreground">
                        <tr>
                          {['Компания', 'Резюме', 'Вакансия', 'Дата просмотра'].map((label) => (
                            <th key={label} scope="col" className="p-3 font-medium sm:px-5">{label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {history.map(({ id, companyName, resumeTitle, vacancyTitle, viewedAt }) => {
                          const date = new Date(viewedAt)
                          return (
                            <tr key={id} className="border-t border-border">
                              <th scope="row" className="break-words p-3 font-medium sm:px-5">{companyName || '—'}</th>
                              <td className="break-words p-3 sm:px-5">{resumeTitle}</td>
                              <td className="break-words p-3 sm:px-5">{vacancyTitle || '—'}</td>
                              <td className="whitespace-nowrap p-3 tabular-nums sm:px-5">
                                {Number.isFinite(date.getTime()) ? <time dateTime={viewedAt}>{dateLabel.format(date)}</time> : '—'}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )
        )}
      </div>
    </DashboardLayout>
  )
}
