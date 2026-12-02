'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { MatchCard } from '@/components/matching/match-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ListSkeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { VacancyMatch } from '@/types/matching'
import { matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { Users, Filter, Search } from 'lucide-react'

export default function EmployerMatchesPage() {
  const [matches, setMatches] = useState<VacancyMatch[]>([])
  const [filteredMatches, setFilteredMatches] = useState<VacancyMatch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [scoreFilter, setScoreFilter] = useState<string>('all')
  const [vacancyFilter, setVacancyFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('score_desc')
  const { toast } = useToast()

  useEffect(() => {
    fetchMatches()
  }, [])

  useEffect(() => {
    filterMatches()
  }, [matches, searchQuery, scoreFilter, vacancyFilter, statusFilter, sortBy])

  const fetchMatches = async () => {
    setIsLoading(true)
    try {
      if (!isDemoMode()) {
        const { data } = await matchingAPI.getEmployerMatches()
        if (!data.success) throw new Error(data.message)
        setMatches(data.data)
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        const mockMatches: VacancyMatch[] = [
          {
            id: '1',
            resumeId: 'r1',
            vacancyId: 'v1',
            score: 3.9,
            candidateViewed: true,
            employerViewed: true,
            candidateInterested: false,
            employerInterested: true,
            criteriaScores: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            resume: {
              id: 'r1',
              candidateId: 'c1',
              title: 'Senior Frontend Developer',
              summary: 'Опытный frontend разработчик с 5+ годами опыта работы с React и TypeScript.',
              isActive: true,
              experiences: [
                {
                  id: 'exp1',
                  position: 'Senior Frontend Developer',
                  company: 'ТехноПрогресс',
                  location: 'Москва',
                  startDate: '2021-01',
                  endDate: '',
                  isCurrent: true,
                  description: 'Разработка фронтенда для корпоративных приложений',
                  achievements: ['Повысил производительность на 40%', 'Внедрил TypeScript']
                }
              ],
              educations: [
                {
                  id: 'edu1',
                  institution: 'МГУ',
                  degree: 'Магистр',
                  fieldOfStudy: 'Информатика',
                  startDate: '2014-09',
                  endDate: '2016-06',
                  isCurrent: false
                }
              ],
              skills: [
                { id: 'skill1', name: 'React', level: 4, years: 5 },
                { id: 'skill2', name: 'TypeScript', level: 4, years: 4 },
                { id: 'skill3', name: 'Redux', level: 3, years: 3 }
              ],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          },
          {
            id: '2',
            resumeId: 'r2',
            vacancyId: 'v1',
            score: 3.6,
            candidateViewed: true,
            employerViewed: false,
            candidateInterested: true,
            employerInterested: false,
            criteriaScores: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            resume: {
              id: 'r2',
              candidateId: 'c2',
              title: 'Frontend Developer',
              summary: 'Frontend разработчик с опытом работы 3 года. Специализация на React и JavaScript.',
              isActive: true,
              experiences: [
                {
                  id: 'exp2',
                  position: 'Frontend Developer',
                  company: 'Инновация Софт',
                  location: 'Санкт-Петербург',
                  startDate: '2020-06',
                  endDate: '',
                  isCurrent: true,
                  description: 'Разработка веб-приложений',
                  achievements: ['Оптимизировал процесс разработки', 'Внедрил тесты']
                }
              ],
              educations: [
                {
                  id: 'edu2',
                  institution: 'СПБГУ',
                  degree: 'Бакалавр',
                  fieldOfStudy: 'Прикладная информатика',
                  startDate: '2016-09',
                  endDate: '2020-06',
                  isCurrent: false
                }
              ],
              skills: [
                { id: 'skill4', name: 'React', level: 3, years: 3 },
                { id: 'skill5', name: 'JavaScript', level: 3, years: 3 },
                { id: 'skill6', name: 'CSS', level: 3, years: 3 }
              ],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          },
          {
            id: '3',
            resumeId: 'r3',
            vacancyId: 'v2',
            score: 3.4,
            candidateViewed: false,
            employerViewed: true,
            candidateInterested: false,
            employerInterested: false,
            criteriaScores: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            resume: {
              id: 'r3',
              candidateId: 'c3',
              title: 'Full-stack Developer',
              summary: 'Full-stack разработчик с опытом работы с JavaScript, React, Node.js и MongoDB.',
              isActive: true,
              experiences: [
                {
                  id: 'exp3',
                  position: 'Full-stack Developer',
                  company: 'ЦифраТех',
                  location: 'Москва',
                  startDate: '2019-03',
                  endDate: '2022-06',
                  isCurrent: false,
                  description: 'Полный цикл разработки',
                  achievements: ['Разработал микросервисную архитектуру', 'Внедрил CI/CD']
                }
              ],
              educations: [
                {
                  id: 'edu3',
                  institution: 'МФТИ',
                  degree: 'Магистр',
                  fieldOfStudy: 'Компьютерные науки',
                  startDate: '2017-09',
                  endDate: '2019-06',
                  isCurrent: false
                }
              ],
              skills: [
                { id: 'skill7', name: 'JavaScript', level: 3, years: 4 },
                { id: 'skill8', name: 'React', level: 3, years: 3 },
                { id: 'skill9', name: 'Node.js', level: 3, years: 3 }
              ],
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          }
        ]
        
        setMatches(mockMatches)
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, 'Не удалось загрузить совпадения'),
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  const filterMatches = () => {
    let filtered = [...matches]
    
    // Фильтр по поисковому запросу
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(match => 
        match.resume.title.toLowerCase().includes(query) ||
        match.resume.summary.toLowerCase().includes(query) ||
        match.resume.skills.some(skill => skill.name.toLowerCase().includes(query))
      )
    }
    
    // Фильтр по оценке
    if (scoreFilter !== 'all') {
      const minScore = parseFloat(scoreFilter)
      filtered = filtered.filter(match => match.score >= minScore)
    }
    
    // Фильтр по вакансии
    if (vacancyFilter !== 'all') {
      filtered = filtered.filter(match => match.vacancyId === vacancyFilter)
    }
    
    // Фильтр по статусу карты самооценки
    if (statusFilter !== 'all' && statusFilter !== 'top') {
      filtered = filtered.filter(match => {
        if (statusFilter === 'card_completed') {
          return match.selfAssessmentCard?.status === 'COMPLETED'
        } else if (statusFilter === 'card_sent') {
          return match.selfAssessmentCard?.status === 'SENT_TO_CANDIDATE'
        } else if (statusFilter === 'waiting') {
          return match.selfAssessmentCard?.status === 'COMPLETED' && !match.invitations?.length
        } else if (statusFilter === 'card_none') {
          return !match.selfAssessmentCard
        } else if (statusFilter === 'invited') {
          return match.invitations && match.invitations.length > 0
        }
        return true
      })
    }
    
    // Сортировка
    if (sortBy === 'score_desc') {
      filtered.sort((a, b) => b.score - a.score)
    } else if (sortBy === 'score_asc') {
      filtered.sort((a, b) => a.score - b.score)
    } else if (sortBy === 'card_completed') {
      filtered.sort((a, b) => {
        const aHasCard = a.selfAssessmentCard?.status === 'COMPLETED' ? 1 : 0
        const bHasCard = b.selfAssessmentCard?.status === 'COMPLETED' ? 1 : 0
        return bHasCard - aHasCard
      })
    } else if (sortBy === 'recent') {
      filtered.sort((a, b) => {
        const aDate = new Date(a.updatedAt).getTime()
        const bDate = new Date(b.updatedAt).getTime()
        return bDate - aDate
      })
    }
    
    setFilteredMatches(filtered)
  }

  const handleInterestUpdate = (matchId: string, interested: boolean) => {
    setMatches(prevMatches => 
      prevMatches.map(match => 
        match.id === matchId 
          ? { ...match, employerInterested: interested } 
          : match
      )
    )
  }

  // Получить уникальные вакансии для фильтра
  const vacancies = [...new Set(matches.map(match => match.vacancyId))]
    .map(vacancyId => {
      const count = matches.filter(match => match.vacancyId === vacancyId).length
      return { id: vacancyId, title: `Вакансия ${vacancyId}`, count }
    })

  return (
    <DashboardLayout userType="employer">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Подходящие кандидаты</h1>
            <p className="text-muted-foreground mt-1">
              Кандидаты с оценкой совпадения 3 балла и выше
            </p>
          </div>
        </DashboardPageHeader>

        <div className={`${styles.toolbar} flex flex-col gap-4 sm:flex-row`}>
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по имени, должности, навыкам..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm whitespace-nowrap">Сортировка:</span>
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="По совпадению" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="score_desc">По совпадению</SelectItem>
                <SelectItem value="card_completed">По заполнению карты</SelectItem>
                <SelectItem value="recent">Недавно активные</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Быстрые фильтры-статусы */}
        {(() => {
          const topCandidates = filteredMatches.filter(m => m.score >= 3.8)
          const readyForInterview = filteredMatches.filter(m => m.selfAssessmentCard?.status === 'COMPLETED')
          const waitingDecision = filteredMatches.filter(m => m.selfAssessmentCard?.status === 'COMPLETED' && !m.invitations?.length)
          const cardsSent = filteredMatches.filter(m => m.selfAssessmentCard?.status === 'SENT_TO_CANDIDATE')
          const allCount = filteredMatches.length

          return (
            <div className="flex flex-wrap gap-2">
              <Button
                aria-pressed={statusFilter === 'all'}
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('all')}
              >
                Все ({allCount})
              </Button>
              <Button
                aria-pressed={statusFilter === 'top'}
                variant={statusFilter === 'top' ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setStatusFilter('top')
                  setScoreFilter('3.8')
                }}
                className={topCandidates.length > 0 ? 'border-green-200 dark:border-green-800' : ''}
              >
                Топ-кандидаты ({topCandidates.length})
              </Button>
              <Button
                aria-pressed={statusFilter === 'card_completed'}
                variant={statusFilter === 'card_completed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('card_completed')}
                className={readyForInterview.length > 0 ? 'border-green-200 dark:border-green-800' : ''}
              >
                Готовы к собеседованию ({readyForInterview.length})
              </Button>
              <Button
                aria-pressed={statusFilter === 'waiting'}
                variant={statusFilter === 'waiting' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('waiting')}
                className={waitingDecision.length > 0 ? 'border-orange-200 dark:border-orange-800' : ''}
              >
                Ждут решения ({waitingDecision.length})
              </Button>
              <Button
                aria-pressed={statusFilter === 'card_sent'}
                variant={statusFilter === 'card_sent' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('card_sent')}
                className={cardsSent.length > 0 ? 'border-blue-200 dark:border-blue-800' : ''}
              >
                Карты отправлены ({cardsSent.length})
              </Button>
            </div>
          )
        })()}

        {isLoading ? (
          <ListSkeleton />
        ) : filteredMatches.length > 0 ? (
          <>
            <div className="text-sm text-muted-foreground">
              Найдено кандидатов: <span className="font-semibold text-foreground">{filteredMatches.length}</span>
            </div>
            <div className="space-y-4">
              {filteredMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  userType="employer"
                  onInterestUpdate={handleInterestUpdate}
                />
              ))}
            </div>
          </>
        ) : (
          <div className={`${styles.emptyState} flex min-h-52 flex-col items-center justify-center text-center`}>
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-medium mb-2">Нет подходящих кандидатов</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              {searchQuery || scoreFilter !== 'all' || vacancyFilter !== 'all'
                ? 'Попробуйте изменить параметры поиска или фильтрации'
                : 'В данный момент нет кандидатов, соответствующих вашим вакансиям с оценкой 3+'}
            </p>
            {(searchQuery || scoreFilter !== 'all' || vacancyFilter !== 'all' || statusFilter !== 'all' || sortBy !== 'score_desc') && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchQuery('')
                  setScoreFilter('all')
                  setVacancyFilter('all')
                  setStatusFilter('all')
                  setSortBy('score_desc')
                }}
              >
                Сбросить фильтры
              </Button>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
