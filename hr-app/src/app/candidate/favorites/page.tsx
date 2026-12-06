'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { MatchCard } from '@/components/matching/match-card'
import { matchingAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useAuthStore } from '@/store/auth'
import type { ResumeMatch } from '@/types/matching'

export default function CandidateFavoritesPage() {
  const user = useAuthStore((state) => state.user)
  const [matches, setMatches] = useState<ResumeMatch[]>([])
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const demo = !!user && isDemoMode()

  useEffect(() => {
    if (user?.userType !== 'candidate' || demo) return
    let active = true
    matchingAPI.getCandidateFavorites().then(({ data }) => {
      if (!data.success) throw new Error(data.message)
      if (active) setMatches(data.data)
    }).catch(() => {
      if (active) setError(true)
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [demo, user?.userType])

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-bold tracking-tight">Избранные вакансии</h1>
        </DashboardPageHeader>
        {!demo && loading && <p role="status" className={`${styles.emptyState}`}>Загрузка избранного…</p>}
        {error && <p role="alert" className={`${styles.emptyState}`}>Не удалось загрузить избранное.</p>}
        {(demo || (!loading && !error && matches.length === 0)) && (
          <div className={`${styles.emptyState}`}>
            <Link className="text-primary underline" href="/candidate/matches">Перейти к подходящим вакансиям</Link>
          </div>
        )}
        {matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            userType="candidate"
            onFavoriteUpdate={(_, saved) => {
              if (!saved) setMatches((current) => current.filter((item) => item.vacancyId !== match.vacancyId))
            }}
          />
        ))}
      </div>
    </DashboardLayout>
  )
}
