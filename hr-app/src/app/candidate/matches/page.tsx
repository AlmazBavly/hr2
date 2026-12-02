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
import { ResumeMatch } from '@/types/matching'
import { matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'
import { useToast } from '@/components/ui/use-toast'
import { Star, Filter, Search } from 'lucide-react'
import Link from 'next/link'

export default function CandidateMatchesPage() {
  const [matches, setMatches] = useState<ResumeMatch[]>([])
  const [filteredMatches, setFilteredMatches] = useState<ResumeMatch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [scoreFilter, setScoreFilter] = useState<string>('all')
  const { toast } = useToast()

  useEffect(() => {
    fetchMatches()
  }, [])

  useEffect(() => {
    filterMatches()
  }, [matches, searchQuery, scoreFilter])

  const fetchMatches = async () => {
    setIsLoading(true)
    try {
      if (!isDemoMode()) {
        const { data } = await matchingAPI.getCandidateMatches()
        if (!data.success) throw new Error(data.message)
        setMatches(data.data)
        setIsLoading(false)
        return
      }

      setTimeout(() => {
        const mockMatches: ResumeMatch[] = [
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
            vacancy: {
              id: 'v1',
              employerId: 'e1',
              title: 'Senior Frontend Developer',
              description: 'Мы ищем опытного frontend разработчика...',
              location: 'Москва (удаленно)',
              employmentType: 'Полный рабочий день',
              salary: {
                min: 150000,
                max: 200000,
                currency: 'RUB'
              },
              requirements: [
                { id: 'req1', category: 'hardSkill', name: 'React', importance: 4, minimumLevel: 3, isRequired: true },
                { id: 'req2', category: 'hardSkill', name: 'TypeScript', importance: 3, minimumLevel: 3, isRequired: true },
                { id: 'req3', category: 'hardSkill', name: 'Redux', importance: 3, minimumLevel: 2, isRequired: false }
              ],
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          },
          {
            id: '2',
            resumeId: 'r1',
            vacancyId: 'v2',
            score: 3.6,
            candidateViewed: true,
            employerViewed: true,
            candidateInterested: true,
            employerInterested: false,
            criteriaScores: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            vacancy: {
              id: 'v2',
              employerId: 'e2',
              title: 'Frontend Developer',
              description: 'Разработка веб-приложений...',
              location: 'Санкт-Петербург',
              employmentType: 'Полный рабочий день',
              salary: {
                min: 120000,
                max: 160000,
                currency: 'RUB'
              },
              requirements: [
                { id: 'req1', category: 'hardSkill', name: 'JavaScript', importance: 4, minimumLevel: 3, isRequired: true },
                { id: 'req2', category: 'hardSkill', name: 'React', importance: 3, minimumLevel: 2, isRequired: true },
                { id: 'req3', category: 'softSkill', name: 'Коммуникабельность', importance: 2, minimumLevel: 2, isRequired: false }
              ],
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          },
          {
            id: '3',
            resumeId: 'r1',
            vacancyId: 'v3',
            score: 3.2,
            candidateViewed: false,
            employerViewed: true,
            candidateInterested: false,
            employerInterested: false,
            criteriaScores: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            vacancy: {
              id: 'v3',
              employerId: 'e3',
              title: 'Full-stack Developer',
              description: 'Полный стек разработки...',
              location: 'Москва',
              employmentType: 'Полный рабочий день',
              salary: {
                min: 140000,
                max: 180000,
                currency: 'RUB'
              },
              requirements: [
                { id: 'req1', category: 'hardSkill', name: 'JavaScript', importance: 4, minimumLevel: 3, isRequired: true },
                { id: 'req2', category: 'hardSkill', name: 'Node.js', importance: 3, minimumLevel: 3, isRequired: true },
                { id: 'req3', category: 'hardSkill', name: 'React', importance: 3, minimumLevel: 2, isRequired: true }
              ],
              isActive: true,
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
        match.vacancy.title.toLowerCase().includes(query) ||
        match.vacancy.description.toLowerCase().includes(query) ||
        match.vacancy.requirements.some(req => req.name.toLowerCase().includes(query))
      )
    }
    
    // Фильтр по оценке
    if (scoreFilter !== 'all') {
      const minScore = parseFloat(scoreFilter)
      filtered = filtered.filter(match => match.score >= minScore)
    }
    
    setFilteredMatches(filtered)
  }

  const handleInterestUpdate = (matchId: string, interested: boolean) => {
    setMatches(prevMatches => 
      prevMatches.map(match => 
        match.id === matchId 
          ? { ...match, candidateInterested: interested } 
          : match
      )
    )
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Подходящие вакансии</h1>
            <p className="text-muted-foreground mt-1">
              Здесь вы найдете вакансии, которые соответствуют вашему резюме с оценкой 75% и выше
            </p>
          </div>
        </DashboardPageHeader>

        <div className={`${styles.toolbar} flex flex-col gap-4 sm:flex-row`}>
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Поиск по ключевым словам..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm whitespace-nowrap">Сортировка:</span>
            <Select
              value={scoreFilter}
              onValueChange={(value) => setScoreFilter(value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="По совпадению" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">По совпадению</SelectItem>
                <SelectItem value="3.8">Только новые (95%+)</SelectItem>
                <SelectItem value="3.5">От 88%</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <ListSkeleton count={3} />
        ) : filteredMatches.length > 0 ? (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Найдено: <span className="font-semibold text-foreground">{filteredMatches.length} вакансий</span>
            </div>
            {filteredMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                userType="candidate"
                onInterestUpdate={handleInterestUpdate}
              />
            ))}
          </div>
        ) : (
          <div className={`${styles.emptyState} flex min-h-52 flex-col items-center justify-center text-center`}>
            <Star className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-medium mb-2">Нет подходящих вакансий</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              {searchQuery || scoreFilter !== 'all'
                ? 'Попробуйте изменить параметры поиска или фильтрации'
                : 'В данный момент нет вакансий, соответствующих вашему резюме с оценкой 75%+. Обновите свое резюме или подождите появления новых вакансий.'}
            </p>
            <div className="flex gap-3">
              {(searchQuery || scoreFilter !== 'all') && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery('')
                    setScoreFilter('all')
                  }}
                >
                  Сбросить фильтры
                </Button>
              )}
              <Link href="/candidate/resumes">
                <Button>
                  Обновить резюме
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
