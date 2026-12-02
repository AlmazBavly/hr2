'use client'

import { vacancyAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ListSkeleton } from '@/components/ui/skeleton'
import { Briefcase, PlusCircle, Clock, ChevronRight, CheckCircle2, Eye, TrendingUp, TrendingDown, Users, BarChart } from 'lucide-react'
import Link from 'next/link'
import { Vacancy } from '@/types/vacancy'
import { Progress } from '@/components/ui/progress'

interface VacancyStats {
  views: number
  viewsTrend: number
  matches: number
  matches90Plus: number
  matches80Plus: number
  responses: number
  conversion: number
  quality: number
  readyCandidates: number
}

export default function EmployerVacanciesPage() {
  const { toast } = useToast()
  const [vacancies, setVacancies] = useState<Vacancy[]>([])
  const [vacancyStats, setVacancyStats] = useState<Record<string, VacancyStats>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchVacancies()
  }, [])

  const fetchVacancies = async () => {
    setIsLoading(true)
    if (!isDemoMode()) {
      try {
        const { data } = await vacancyAPI.getAllVacancies()
        if (!data.success) throw new Error(data.message)
        setVacancies(data.data)
      } catch {
        toast({ title: 'Не удалось загрузить вакансии', variant: 'destructive' })
      } finally {
        setIsLoading(false)
      }
      return
    }
    setTimeout(() => {
      const vacanciesData = [
        {
          id: '1',
          employerId: 'e1',
          title: 'Frontend Developer',
          description: 'Мы ищем опытного frontend разработчика...',
          location: 'Москва (удаленно)',
          employmentType: 'Полный рабочий день',
          salary: { min: 120000, max: 180000, currency: 'RUB' },
          requirements: [],
          isActive: true,
          createdAt: '2023-10-01T00:00:00Z',
          updatedAt: '2023-11-12T00:00:00Z'
        },
        {
          id: '2',
          employerId: 'e1',
          title: 'Backend Developer',
          description: 'Разработка серверной части приложений...',
          location: 'Санкт-Петербург',
          employmentType: 'Полный рабочий день',
          salary: { min: 140000, max: 200000, currency: 'RUB' },
          requirements: [],
          isActive: false,
          createdAt: '2023-09-15T00:00:00Z',
          updatedAt: '2023-11-05T00:00:00Z'
        }
      ]
      setVacancies(vacanciesData)
      
      // Моковые данные статистики
      setVacancyStats({
        '1': {
          views: 234,
          viewsTrend: 18,
          matches: 45,
          matches90Plus: 8,
          matches80Plus: 37,
          responses: 12,
          conversion: 5.1,
          quality: 92,
          readyCandidates: 3
        },
        '2': {
          views: 56,
          viewsTrend: -12,
          matches: 12,
          matches90Plus: 0,
          matches80Plus: 12,
          responses: 1,
          conversion: 1.8,
          quality: 58,
          readyCandidates: 0
        }
      })
      setIsLoading(false)
    }, 1000)
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
      case 'draft': return 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'
      case 'closed': return 'bg-slate-500/10 text-slate-500 hover:bg-slate-500/20'
      default: return ''
    }
  }

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight">Мои вакансии</h1>
          <Link href="/employer/vacancies/new">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Создать вакансию
            </Button>
          </Link>
        </DashboardPageHeader>

        <section aria-labelledby="vacancies-heading" className="space-y-4">
          <h2 id="vacancies-heading" className="px-1 text-lg font-semibold">Список вакансий</h2>
            {isLoading ? (
              <ListSkeleton />
            ) : vacancies.length > 0 ? (
              <div role="list" className="space-y-5">
                {vacancies.map((vacancy) => {
                  const stats = vacancyStats[vacancy.id]
                  const qualityColor = stats?.quality >= 75 ? 'text-green-600 dark:text-green-400' : 
                                      stats?.quality >= 60 ? 'text-orange-600 dark:text-orange-400' : 
                                      'text-red-600 dark:text-red-400'
                  
                  return (
                    <Card key={vacancy.id} role="listitem" className={`${styles.recordCard} p-4 sm:p-6`}>
                      <CardContent>
                        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <h3 className="break-words text-xl font-semibold">{vacancy.title}</h3>
                              {vacancy.isActive ? (
                                <Badge className="bg-green-500/10 text-green-800 border-green-200 dark:border-green-800">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Активна
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-gray-600 dark:text-gray-400">Неактивна</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {vacancy.location} · {vacancy.employmentType}
                            </p>
                            {vacancy.salary && (
                              <p className="text-base font-semibold mb-3">
                                {vacancy.salary.min.toLocaleString('ru-RU')} - {vacancy.salary.max.toLocaleString('ru-RU')} ₽
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                              {vacancy.description}
                            </p>
                          </div>
                          <Link href={`/employer/vacancies/${vacancy.id}`}>
                            <Button variant="ghost" size="sm" className="h-8 gap-1">
                              Подробнее
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>

                        {stats && (
                          <>
                            <div className={`${styles.detailRow} mb-4 p-4`}>
                              <h4 className="mb-3 text-sm font-semibold">Статистика за 7 дней</h4>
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
                                  <div className="text-sm text-muted-foreground mb-1">Отклики</div>
                                  <div className="text-lg font-bold tabular-nums">{stats.responses}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    конверсия {stats.conversion}%
                                  </div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground mb-1">Качество вакансии</div>
                                  <div className={`text-lg font-bold tabular-nums ${qualityColor}`}>{stats.quality}%</div>
                                  <Progress value={stats.quality} className="h-2 mt-2" />
                                </div>
                              </div>
                              {stats.readyCandidates > 0 && (
                                <div className="text-sm text-green-600 dark:text-green-400 mb-2">
                                  {stats.readyCandidates} {stats.readyCandidates === 1 ? 'кандидат готов' : 'кандидата готовы'} к собеседованию
                                </div>
                              )}
                            </div>

                            {stats.quality >= 90 && (
                              <div className="border-t pt-4 mb-4">
                                <p className="text-sm text-green-600 dark:text-green-400">
                                  Эта вакансия в топ-5% по эффективности
                                </p>
                                <h4 className="text-sm font-semibold mb-2 mt-3">Рекомендации:</h4>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                  <li>• Добавьте информацию о команде → +8% откликов</li>
                                  <li>• Обновите описание проекта → +5% просмотров</li>
                                </ul>
                              </div>
                            )}

                            {stats.quality < 75 && (
                              <div className="border-t pt-4 mb-4">
                                <p className={`text-sm ${stats.quality >= 60 ? 'text-orange-600 dark:text-orange-400' : 'text-red-600 dark:text-red-400'}`}>
                                  {stats.quality >= 60 
                                    ? 'Эта вакансия работает хуже среднего'
                                    : 'Эта вакансия требует улучшения'
                                  }
                                </p>
                                <h4 className="text-sm font-semibold mb-2 mt-3 text-red-600 dark:text-red-400">
                                  Что исправить:
                                </h4>
                                <ul className="text-sm text-muted-foreground space-y-1">
                                  <li className="text-red-600 dark:text-red-400">• Зарплата ниже рынка на 15% (средняя: 180-280К ₽)</li>
                                  <li>• Описание слишком короткое (добавьте 2-3 абзаца)</li>
                                  <li>• Требования слишком строгие (5+ требований категории 4)</li>
                                </ul>
                              </div>
                            )}

                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4 pt-4 border-t">
                              <Clock className="h-3 w-3" />
                              Опубликовано: {new Date(vacancy.createdAt).toLocaleDateString('ru-RU', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              })} • Обновлено: {new Date(vacancy.updatedAt).toLocaleDateString('ru-RU', {
                                day: 'numeric',
                                month: 'long',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>

                          </>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <div className={`${styles.emptyState} flex min-h-52 flex-col items-center justify-center text-center`}>
                <Briefcase className="h-10 w-10 text-muted-foreground mb-4" />
                <h3 className="font-medium mb-1">Нет вакансий</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Создайте свою первую вакансию, чтобы начать поиск кандидатов
                </p>
                <Link href="/employer/vacancies/new">
                  <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Создать вакансию
                  </Button>
                </Link>
              </div>
            )}
        </section>
      </div>
    </DashboardLayout>
  )
}

