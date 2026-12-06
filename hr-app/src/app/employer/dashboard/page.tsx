'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, PlusCircle } from 'lucide-react'
import { DashboardLayout } from '@/components/dashboard/layout'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScoreRing } from '@/components/ui/score-ring'
import { matchingAPI, vacancyAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useAuthStore } from '@/store/auth'
import type { VacancyMatch } from '@/types/matching'
import type { Vacancy } from '@/types/vacancy'

type VacancyOverview = Pick<Vacancy, 'id' | 'title' | 'isActive'> & { matchCount: number }
type MatchOverview = {
  id: string
  name: string
  vacancyTitle?: string
  skills: string[]
  score: number
  status: 'completed' | 'waiting' | 'invited' | 'matched'
}

const matchStatus = {
  completed: { label: 'Самооценка заполнена', order: 0 },
  matched: { label: 'Совпадение', order: 1 },
  waiting: { label: 'Ждём самооценку', order: 2 },
  invited: { label: 'Приглашение отправлено', order: 3 },
} satisfies Record<MatchOverview['status'], { label: string; order: number }>

const demoVacancies: VacancyOverview[] = [
  { id: '1', title: 'Frontend Developer', isActive: true, matchCount: 2 },
  { id: '2', title: 'Backend Developer', isActive: true, matchCount: 1 },
  { id: '3', title: 'UX/UI Designer', isActive: false, matchCount: 0 },
]

const demoMatches: MatchOverview[] = [
  { id: '1', name: 'Алексей Петров', vacancyTitle: 'Frontend Developer', skills: ['React', 'TypeScript'], score: 3.9, status: 'completed' },
  { id: '2', name: 'Елена Смирнова', vacancyTitle: 'Frontend Developer', skills: ['React', 'CSS'], score: 3.7, status: 'waiting' },
  { id: '3', name: 'Дмитрий Иванов', vacancyTitle: 'Backend Developer', skills: ['Node.js', 'PostgreSQL'], score: 3.5, status: 'matched' },
]

export default function EmployerDashboard() {
  const user = useAuthStore((state) => state.user)
  const demo = !!user && isDemoMode()
  const [vacancies, setVacancies] = useState<VacancyOverview[]>([])
  const [matches, setMatches] = useState<MatchOverview[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    if (!user || demo) return

    let active = true
    Promise.all([vacancyAPI.getAllVacancies(), matchingAPI.getEmployerMatches()])
      .then(([vacanciesResponse, matchesResponse]) => {
        if (!active) return
        const vacancyData: Vacancy[] = vacanciesResponse.data.data
        const matchData: VacancyMatch[] = matchesResponse.data.data
        const counts = new Map<string, number>()
        for (const match of matchData) {
          counts.set(match.vacancyId, (counts.get(match.vacancyId) ?? 0) + 1)
        }
        setVacancies(vacancyData.map(({ id, title, isActive }) => ({
          id, title, isActive, matchCount: counts.get(id) ?? 0,
        })))
        setMatches(matchData.map(({ id, resume, vacancy, score, selfAssessmentCard, invitations }) => {
          let status: MatchOverview['status'] = 'matched'
          if (invitations?.some((invitation) => invitation.status === 'PENDING')) status = 'invited'
          else if (selfAssessmentCard?.status === 'COMPLETED') status = 'completed'
          else if (selfAssessmentCard?.status === 'SENT_TO_CANDIDATE') status = 'waiting'
          return {
            id, score, status,
            name: resume.candidate?.fullName || resume.title,
            vacancyTitle: vacancy?.title,
            skills: resume.skills.slice(0, 3).map(({ name }) => name),
          }
        }))
      })
      .catch(() => { if (active) setLoadError(true) })
      .finally(() => { if (active) setIsLoading(false) })

    return () => { active = false }
  }, [demo, loadAttempt, user])

  const displayedVacancies = demo ? demoVacancies : vacancies
  const displayedMatches = demo ? demoMatches : matches
  const loading = !demo && isLoading
  const failed = !demo && loadError
  const priorityMatches = [...displayedMatches].sort((first, second) =>
    matchStatus[first.status].order - matchStatus[second.status].order || second.score - first.score
  )
  const shortcuts = [
    { href: '/employer/vacancies', label: 'Активные вакансии', count: displayedVacancies.filter(({ isActive }) => isActive).length },
    { href: '/employer/matches', label: 'Совпадения', count: displayedMatches.length },
    { href: '/employer/candidates', label: 'Пул кандидатов' },
    { href: '/employer/analytics', label: 'Аналитика' },
  ]

  function retry() {
    setLoadError(false)
    setIsLoading(true)
    setLoadAttempt((attempt) => attempt + 1)
  }

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-7">
        <header className={`${styles.welcome} flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="min-w-0">
            <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">Личный кабинет работодателя</h1>
            {demo && <p className="mt-1 text-sm text-muted-foreground">Демо-режим · пример данных</p>}
          </div>
          <Button asChild variant="secondary" className={styles.create}>
            <Link href="/employer/vacancies/new">
              <PlusCircle aria-hidden="true" /> Создать вакансию
            </Link>
          </Button>
        </header>

        <nav aria-label="Разделы кабинета работодателя" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {shortcuts.map(({ label, href, count }) => (
            <Link key={href} href={href} className={`${styles.shortcut} flex min-w-0 flex-col justify-between gap-2 p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-4`}>
              <span className="text-sm font-medium leading-snug">{label}</span>
              <span className="flex min-h-7 items-center justify-between text-muted-foreground">
                {count !== undefined && !loading && !failed && (
                  <span className="text-xl font-semibold text-foreground tabular-nums">{count}</span>
                )}
                <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </nav>

        {loading ? (
          <div role="status" className={`${styles.panel} space-y-3 px-4 py-6 sm:px-6`}>
            <span className="sr-only">Загружаем данные кабинета…</span>
            <div className="h-4 w-2/5 rounded bg-muted motion-safe:animate-pulse" aria-hidden="true" />
            <div className="h-3 w-1/4 rounded bg-muted motion-safe:animate-pulse" aria-hidden="true" />
          </div>
        ) : failed ? (
          <div className={`${styles.panel} space-y-3 px-4 py-6 sm:px-6`}>
            <p role="alert" className="text-sm text-destructive">Не удалось загрузить данные кабинета.</p>
            <Button type="button" variant="outline" onClick={retry}>Повторить загрузку</Button>
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <section aria-labelledby="employer-matches-heading" className={`${styles.panel} overflow-hidden`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 p-4 sm:px-6">
                <h2 id="employer-matches-heading" className="text-lg font-semibold">Подходящие кандидаты</h2>
                <Button asChild variant="link" className="px-0">
                  <Link href="/employer/matches">Все совпадения <ArrowRight aria-hidden="true" /></Link>
                </Button>
              </div>
              {priorityMatches.length > 0 ? (
                <ul className="divide-y divide-border border-t border-border">
                  {priorityMatches.slice(0, 5).map((candidate) => (
                    <li key={candidate.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 sm:px-6">
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-semibold break-words">
                          <Link href={`/employer/matches/${candidate.id}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                            {candidate.name}
                          </Link>
                        </h3>
                        {candidate.vacancyTitle && <p className="text-sm break-words text-muted-foreground">{candidate.vacancyTitle}</p>}
                        {candidate.skills.length > 0 && <p className="text-sm break-words text-muted-foreground">{candidate.skills.join(' · ')}</p>}
                        <Badge variant="secondary" className="mt-1 whitespace-normal">{matchStatus[candidate.status].label}</Badge>
                      </div>
                      <ScoreRing score={candidate.score} size="sm" showTooltip={false} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border-t border-border p-4 text-sm text-muted-foreground sm:px-6">
                  {displayedVacancies.length === 0 ? 'Опубликуйте вакансию, чтобы начать подбор.' : 'Пока нет резюме, подходящих по требованиям ваших вакансий.'}
                </p>
              )}
            </section>

            <section aria-labelledby="employer-vacancies-heading" className={`${styles.panel} overflow-hidden`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 p-4 sm:px-6">
                <h2 id="employer-vacancies-heading" className="text-lg font-semibold">Мои вакансии</h2>
                <Button asChild variant="link" className="px-0">
                  <Link href="/employer/vacancies">Все вакансии <ArrowRight aria-hidden="true" /></Link>
                </Button>
              </div>
              {displayedVacancies.length > 0 ? (
                <ul className="divide-y divide-border border-t border-border">
                  {displayedVacancies.slice(0, 5).map((vacancy) => (
                    <li key={vacancy.id} className="p-4 sm:px-6">
                      <h3 className="font-semibold break-words">
                        <Link href={`/employer/vacancies/${vacancy.id}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                          {vacancy.title}
                        </Link>
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant={vacancy.isActive ? 'secondary' : 'outline'}>{vacancy.isActive ? 'Активна' : 'Неактивна'}</Badge>
                        <span>Совпадений: <span className="tabular-nums">{vacancy.matchCount}</span></span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="border-t border-border p-4 text-sm text-muted-foreground sm:px-6">У вас пока нет вакансий.</p>
              )}
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
