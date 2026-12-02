'use client'

import { matchingAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { ExternalLink, Eye, Calendar, Building } from 'lucide-react'
import Link from 'next/link'

interface View {
  id: string
  resumeId: string
  resumeTitle: string
  viewedBy: string
  companyName: string
  viewedAt: string
  vacancyTitle?: string
}

export default function CandidateViewsPage() {
  const { toast } = useToast()
  const [views, setViews] = useState<View[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchViews()
  }, [])

  const fetchViews = async () => {
    setIsLoading(true)
    if (!isDemoMode()) {
      try {
        const { data } = await matchingAPI.getCandidateResumeViews()
        setViews(data.data)
      } catch {
        toast({ title: 'Не удалось загрузить историю просмотров', variant: 'destructive' })
      } finally {
        setIsLoading(false)
      }
      return
    }
    setTimeout(() => {
      setViews([
        {
          id: '1',
          resumeId: 'r1',
          resumeTitle: 'Fullstack разработчик',
          viewedBy: 'employer-1',
          companyName: 'ТехноПрогресс',
          viewedAt: '2023-11-15T10:30:00Z',
          vacancyTitle: 'Senior Frontend Developer'
        },
        {
          id: '2',
          resumeId: 'r1',
          resumeTitle: 'Fullstack разработчик',
          viewedBy: 'employer-2',
          companyName: 'Инновация Софт',
          viewedAt: '2023-11-14T15:20:00Z',
          vacancyTitle: 'React Developer'
        },
        {
          id: '3',
          resumeId: 'r1',
          resumeTitle: 'Fullstack разработчик',
          viewedBy: 'employer-3',
          companyName: 'ЦифраТех',
          viewedAt: '2023-11-13T09:15:00Z'
        }
      ])
      setIsLoading(false)
    }, 1000)
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader>
          <h1 className="text-3xl font-bold tracking-tight">Просмотры резюме</h1>
          <p className="text-muted-foreground mt-1">
            История просмотров ваших резюме работодателями
          </p>
        </DashboardPageHeader>

        <Card>
          <CardHeader>
            <CardTitle>История просмотров</CardTitle>
            <CardDescription>
              Работодатели, которые просмотрели ваши резюме
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : views.length > 0 ? (
              <div className="space-y-4">
                {views.map((view) => (
                  <div
                    key={view.id}
                    className={`${styles.listRow} p-4 transition-colors`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <h3 className="font-semibold">{view.companyName}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Просмотрел резюме: <span className="font-medium">{view.resumeTitle}</span>
                        </p>
                        {view.vacancyTitle && (
                          <p className="text-sm text-muted-foreground mb-2">
                            В рамках вакансии: <span className="font-medium">{view.vacancyTitle}</span>
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {new Date(view.viewedAt).toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          Просмотрено
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`${styles.emptyState} flex min-h-52 flex-col items-center justify-center text-center`}>
                <ExternalLink className="h-10 w-10 text-muted-foreground mb-4" />
                <h3 className="font-medium mb-1">Нет просмотров</h3>
                <p className="text-sm text-muted-foreground">
                  Ваши резюме еще не просматривались работодателями
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}

