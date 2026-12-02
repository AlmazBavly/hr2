'use client'

import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import styles from '@/components/dashboard/Dashboard.module.css'
import Link from 'next/link'
import { ArrowRight, PlusCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScoreRing } from '@/components/ui/score-ring'
import { matchingAPI, resumeAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useAuthStore } from '@/store/auth'
import { FavoriteButton } from '@/components/matching/favorite-button'
import { SelfAssessmentNotification } from '@/components/self-assessment/self-assessment-notification'
import type { ResumeMatch, SelfAssessmentCard } from '@/types/matching'
import { EMPLOYMENT_TYPES } from '@/types/vacancy'

interface VacancyMatch {
  id: string
  title: string
  company: string
  score: number
  isSaved?: boolean
  location: string
  employmentType?: string
  salary?: string
  hasInvitation?: boolean
}

export default function CandidateDashboard() {
  const user = useAuthStore((state) => state.user)
  const demo = !!user && isDemoMode()
  const [resumeCount, setResumeCount] = useState(0)
  const [matchedVacancies, setMatchedVacancies] = useState<VacancyMatch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [invitationsCount, setInvitationsCount] = useState(0)
  const [assessmentCards, setAssessmentCards] = useState<SelfAssessmentCard[]>([])
  const [resumeViews, setResumeViews] = useState(0)

  useEffect(() => {
    if (!user) return
    if (!demo) {
      let active = true
      Promise.all([resumeAPI.getAllResumes(), matchingAPI.getCandidateMatches(), matchingAPI.getCandidateInvitations(), matchingAPI.getCandidateResumeViews(), matchingAPI.getCandidateSelfAssessmentCards()])
        .then(([resumesResponse, matchesResponse, invitationsResponse, viewsResponse, assessmentResponse]) => {
          if (!active) return
          if (![resumesResponse, matchesResponse, invitationsResponse, viewsResponse, assessmentResponse].every(({ data }) => data.success)) throw new Error()
          const matches: ResumeMatch[] = matchesResponse.data.data
          setResumeCount(resumesResponse.data.data.length)
          setMatchedVacancies(matches.map(({ id, score, vacancy, invitations, isSaved }) => ({
            id, score, isSaved,
            title: vacancy.title,
            company: vacancy.employer?.companyName ?? '',
            location: vacancy.location,
            employmentType: EMPLOYMENT_TYPES.find(({ value }) => value === vacancy.employmentType)?.label ?? vacancy.employmentType,
            hasInvitation: Boolean(invitations?.length),
          })))
          setAssessmentCards((assessmentResponse.data.data as SelfAssessmentCard[]).filter((card) => card.status === 'SENT_TO_CANDIDATE'))
          setResumeViews(viewsResponse.data.data.length)
          setInvitationsCount(invitationsResponse.data.data.length)
        })
        .catch(() => {
          if (active) setLoadError(true)
        })
        .finally(() => { if (active) setIsLoading(false) })
      return () => { active = false }
    }

    const timer = setTimeout(() => {
      setResumeCount(2)
      setResumeViews(24)
      setInvitationsCount(1)

      setMatchedVacancies([
        {
          id: '1',
          title: 'Senior Frontend Developer',
          company: 'Яндекс',
          score: 3.8,
          location: 'Москва',
          employmentType: 'Full-time',
          salary: '200 000 - 250 000 ₽',
          hasInvitation: true
        },
        {
          id: '2',
          title: 'Full Stack Developer',
          company: 'Сбер',
          score: 3.4,
          location: 'Москва',
          employmentType: 'Full-time',
          salary: '180 000 - 220 000 ₽',
        },
        {
          id: '3',
          title: 'JavaScript Developer',
          company: 'Avito',
          score: 3.0,
          location: 'Санкт-Петербург',
          employmentType: 'Full-time',
          salary: '150 000 - 200 000 ₽',
        }
      ])

      setIsLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [demo, loadAttempt, user])

  const shortcuts = [
    { label: 'Подходящие вакансии', href: '/candidate/matches', count: matchedVacancies.length },
    { label: 'Приглашения', href: '/candidate/invitations', count: invitationsCount },
    { label: 'Просмотры резюме', href: '/candidate/views', count: resumeViews },
    { label: 'Избранное', href: '/candidate/favorites' },
  ]

  function retry() {
    setLoadError(false)
    setIsLoading(true)
    setLoadAttempt((attempt) => attempt + 1)
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-7">
        <header className={`${styles.welcome} flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="min-w-0">
            <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">Личный кабинет кандидата</h1>
            {demo && <p className="mt-1 text-sm text-muted-foreground">Демо-режим · пример данных</p>}
          </div>
          <Button asChild variant="secondary" className={styles.create}>
            <Link href="/candidate/resumes/new">
              <PlusCircle aria-hidden="true" />
              Создать резюме
            </Link>
          </Button>
        </header>

        {assessmentCards.map((card) => <SelfAssessmentNotification key={card.id} card={card} />)}

        <nav aria-label="Разделы кабинета кандидата" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {shortcuts.map(({ label, href, count }) => (
            <Link key={href} href={href} className={`${styles.shortcut} flex min-w-0 flex-col justify-between gap-2 p-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-4`}>
              <span className="text-sm font-medium leading-snug">{label}</span>
              <span className="flex min-h-7 items-center justify-between text-muted-foreground">
                {count !== undefined && !isLoading && !loadError && (
                  <span className="text-xl font-semibold text-foreground tabular-nums">{count}</span>
                )}
                <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </nav>

        <section aria-labelledby="candidate-matches-heading" aria-busy={isLoading} className={`${styles.panel} overflow-hidden`}>
          <div className="flex flex-col items-start gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <h2 id="candidate-matches-heading" className="text-lg font-semibold sm:text-xl">Рекомендуемые вакансии</h2>
            <Button asChild variant="link" className="px-0">
              <Link href="/candidate/matches">Все совпадения <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>

          {isLoading ? (
            <div role="status" className="space-y-3 border-t border-border px-4 py-6 sm:px-6">
              <span className="sr-only">Загружаем вакансии…</span>
              <div className="h-4 w-2/5 rounded bg-muted motion-safe:animate-pulse" aria-hidden="true" />
              <div className="h-3 w-1/4 rounded bg-muted motion-safe:animate-pulse" aria-hidden="true" />
            </div>
          ) : loadError ? (
            <div className="space-y-3 border-t border-border px-4 py-6 sm:px-6">
              <p role="alert" className="text-sm text-destructive">Не удалось загрузить данные кабинета.</p>
              <Button type="button" variant="outline" onClick={retry}>Повторить загрузку</Button>
            </div>
          ) : matchedVacancies.length > 0 ? (
            <ul className="divide-y divide-border border-t border-border">
              {matchedVacancies.map((vacancy) => (
                <li key={vacancy.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-4 py-4 sm:gap-x-5 sm:px-6">
                  <div className="min-w-0 space-y-2">
                    <h3 className="text-base font-semibold break-words">
                      <Link href={`/candidate/matches/${vacancy.id}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                        {vacancy.title}
                      </Link>
                    </h3>
                    <p className="text-sm break-words text-muted-foreground">
                      {[vacancy.company, vacancy.location, vacancy.employmentType].filter(Boolean).join(' · ')}
                    </p>
                    {vacancy.salary && <p className="text-sm font-medium tabular-nums">{vacancy.salary}</p>}
                    {vacancy.hasInvitation && <Badge variant="secondary">Есть приглашение</Badge>}
                  </div>
                  <ScoreRing score={vacancy.score} size="sm" showTooltip={false} />
                  <div className="col-span-2 mt-2">
                    <FavoriteButton matchId={vacancy.id} initialSaved={vacancy.isSaved} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-1 border-t border-border px-4 py-6 sm:px-6">
              <h3 className="font-medium">Пока нет подходящих вакансий</h3>
              <p className="text-sm text-muted-foreground">
                {resumeCount === 0
                  ? 'Создайте резюме, чтобы система могла подобрать для вас вакансии.'
                  : 'Они появятся здесь, когда резюме совпадёт с требованиями вакансии.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  )
}
