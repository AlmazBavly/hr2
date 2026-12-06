'use client'

import { resumeAPI, getApiErrorMessage } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ListSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { FileText, PlusCircle, Clock, ChevronRight, CheckCircle2, Eye, TrendingUp, TrendingDown, BarChart, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Resume } from '@/types/resume'
import { Progress } from '@/components/ui/progress'
import { apiClient } from '@/lib/api-client'
import { useToast } from '@/components/ui/use-toast'

interface ResumeStats {
  views: number
  viewsTrend: number
  matches: number
  matches90Plus: number
  matches80Plus: number
  invitations: number
  conversion: number
  quality: number
}

export default function CandidateResumesPage() {
  const { toast } = useToast()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [resumeStats, setResumeStats] = useState<Record<string, ResumeStats>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    fetchResumes()
  }, [])

  const fetchResumes = async () => {
    setIsLoading(true)
    if (!isDemoMode()) {
      try {
        const { data } = await resumeAPI.getAllResumes()
        if (!data.success) throw new Error(data.message)
        setResumes(data.data)
      } catch {
        toast({ title: 'Не удалось загрузить резюме', variant: 'destructive' })
      } finally {
        setIsLoading(false)
      }
      return
    }
    setTimeout(() => {
      const resumesData = [
        {
          id: '1',
          candidateId: 'c1',
          title: 'Fullstack разработчик',
          summary: 'Опытный fullstack разработчик с 5+ годами опыта...',
          isActive: true,
          experiences: [],
          educations: [],
          skills: [],
          createdAt: '2023-10-01T00:00:00Z',
          updatedAt: '2023-11-10T00:00:00Z'
        },
        {
          id: '2',
          candidateId: 'c1',
          title: 'UI/UX дизайнер',
          summary: 'Дизайнер с опытом создания пользовательских интерфейсов...',
          isActive: false,
          experiences: [],
          educations: [],
          skills: [],
          createdAt: '2023-09-15T00:00:00Z',
          updatedAt: '2023-10-15T00:00:00Z'
        }
      ]
      setResumes(resumesData)
      
      // Моковые данные статистики
      setResumeStats({
        '1': {
          views: 127,
          viewsTrend: 15,
          matches: 24,
          matches90Plus: 8,
          matches80Plus: 16,
          invitations: 5,
          conversion: 3.9,
          quality: 85
        },
        '2': {
          views: 23,
          viewsTrend: -8,
          matches: 6,
          matches90Plus: 0,
          matches80Plus: 2,
          invitations: 0,
          conversion: 0,
          quality: 62
        }
      })
      setIsLoading(false)
    }, 1000)
  }

  const handleDelete = async (resumeId: string) => {
    if (!confirm('Вы уверены, что хотите удалить это резюме?')) return

    setDeletingId(resumeId)
    try {
      await apiClient.delete(`/resumes/${resumeId}`)
      setResumes(resumes.filter(r => r.id !== resumeId))
      toast({
        title: 'Успешно',
        description: 'Резюме удалено',
      })
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось удалить резюме'),
        variant: 'destructive',
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight">Мои резюме</h1>
          <Link href="/candidate/resumes/new">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Создать резюме
            </Button>
          </Link>
        </DashboardPageHeader>

        <section aria-labelledby="resumes-heading" className="space-y-4">
          <h2 id="resumes-heading" className="px-1 text-lg font-semibold">Список резюме</h2>
            {isLoading ? (
              <ListSkeleton />
            ) : resumes.length > 0 ? (
              <div role="list" className="space-y-5">
                {resumes.map((resume) => {
                  const stats = resumeStats[resume.id]
                  const qualityColor = stats?.quality >= 75 ? 'text-green-600 dark:text-green-400' : 
                                      stats?.quality >= 60 ? 'text-orange-600 dark:text-orange-400' : 
                                      'text-red-600 dark:text-red-400'
                  
                  return (
                    <Card key={resume.id} role="listitem" className={`${styles.recordCard} p-4 sm:p-6`}>
                      <CardContent>
                        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <h3 className="break-words text-xl font-semibold">{resume.title}</h3>
                              {resume.isActive ? (
                                <Badge className="bg-green-500/10 text-green-800 border-green-200 dark:border-green-800">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Активно
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-gray-600 dark:text-gray-400">Неактивно</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                              {resume.summary}
                            </p>
                          </div>
                          <Link href={`/candidate/resumes/${resume.id}`}>
                            <Button variant="ghost" size="sm" className="h-8 gap-1">
                              Подробнее
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>

                        {stats && (
                          <>
                            <div className={`${styles.detailRow} mb-4 p-4`}>
                              <h4 className="mb-3 text-sm font-semibold">Статистика за 30 дней</h4>
                              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm text-muted-foreground">Просмотры</span>
                                  </div>
                                  <div className="text-lg font-bold tabular-nums">{stats.views}</div>
                                  {stats.viewsTrend !== 0 && (
                                    <div className={`flex items-center gap-1 text-xs ${stats.viewsTrend > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                      {stats.viewsTrend > 0 ? (
                                        <TrendingUp className="h-3 w-3" />
                                      ) : (
                                        <TrendingDown className="h-3 w-3" />
                                      )}
                                      <span>{stats.viewsTrend > 0 ? '+' : ''}{stats.viewsTrend}% за неделю</span>
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground mb-1">Совпадения</div>
                                  <div className="text-lg font-bold tabular-nums">{stats.matches}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    <span className="text-green-600 dark:text-green-400">90%+ | {stats.matches90Plus} шт</span>
                                    <br />
                                    <span className="text-blue-600 dark:text-blue-400">80%+ | {stats.matches80Plus} шт</span>
                                  </div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground mb-1">Приглашения</div>
                                  <div className="text-lg font-bold tabular-nums">{stats.invitations}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    конверсия {stats.conversion}%
                                  </div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground mb-1">Качество резюме</div>
                                  <div className={`text-lg font-bold tabular-nums ${qualityColor}`}>{stats.quality}%</div>
                                  <Progress value={stats.quality} className="h-2 mt-2" />
                                </div>
                              </div>
                            </div>

                            {stats.quality < 75 && (
                              <div className="border-t pt-4">
                                <h4 className="text-sm font-semibold mb-2 text-orange-600 dark:text-orange-400">
                                  Улучшите резюме:
                                </h4>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                  <li>• Добавьте 2 сертификата → +10% просмотров</li>
                                  <li>• Обновите портфолио → +5% просмотров</li>
                                  <li>• Добавьте кейс с метриками → +8% приглашений</li>
                                </ul>
                              </div>
                            )}

                            {!resume.isActive && stats.viewsTrend < 0 && (
                              <div className="border-t pt-4 mt-4">
                                <p className="text-sm text-muted-foreground">
                                  Это резюме работает хуже, чем другие. Рекомендуем обновить или деактивировать.
                                </p>
                              </div>
                            )}

                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4 pt-4 border-t">
                              <Clock className="h-3 w-3" />
                              Последнее обновление: {new Date(resume.updatedAt).toLocaleDateString('ru-RU', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </div>

                          </>
                        )}

                            <div className="mt-4 flex flex-wrap gap-2">
                              <Link href={`/candidate/resumes/${resume.id}?edit=true`}>
                                <Button variant="outline" size="sm">Редактировать</Button>
                              </Link>
                              <Link href={`/candidate/resumes/${resume.id}`}>
                                <Button variant="outline" size="sm">Предпросмотр</Button>
                              </Link>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-destructive hover:text-destructive-foreground hover:bg-destructive"
                                onClick={() => handleDelete(resume.id)}
                                disabled={deletingId === resume.id}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                {deletingId === resume.id ? 'Удаление...' : 'Удалить резюме'}
                              </Button>
                            </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
                  ) : (
                    <EmptyState
                      icon={FileText}
                      title="Нет резюме"
                      description="Создайте свое первое резюме, чтобы начать поиск работы. Заполните информацию о себе, опыте работы и навыках, и мы автоматически найдем подходящие вакансии."
                      action={{
                        label: "Создать резюме",
                        href: "/candidate/resumes/new"
                      }}
                    />
                  )}
        </section>
      </div>
    </DashboardLayout>
  )
}

