'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/layout'
import { DashboardPageHeader } from '@/components/dashboard/page-header'
import styles from '@/components/dashboard/Dashboard.module.css'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ArrowLeft, FileText } from 'lucide-react'
import Link from 'next/link'
import { matchingAPI, getApiErrorMessage } from '@/lib/api-client'
import { useToast } from '@/components/ui/use-toast'
import { SelfAssessmentCard } from '@/types/matching'
import { CompleteSelfAssessmentForm } from '@/components/forms/self-assessment/complete-self-assessment-form'

export default function CandidateSelfAssessmentPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [card, setCard] = useState<SelfAssessmentCard | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchCard()
  }, [params.id])

  const fetchCard = async () => {
    setIsLoading(true)
    try {
      const response = await matchingAPI.getCandidateSelfAssessmentCard(params.id as string)
      if (response.data.success) {
        setCard(response.data.data)
      } else {
        throw new Error(response.data.message || 'Не удалось загрузить карту самооценки')
      }
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: getApiErrorMessage(error, error instanceof Error ? error.message : 'Не удалось загрузить карту самооценки'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuccess = () => {
    router.push('/candidate/dashboard')
  }

  if (isLoading) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </DashboardLayout>
    )
  }

  if (!card) {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className={`${styles.emptyState} text-center`}>
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-medium mb-2">Вопросы не найдены</h3>
            <p className="text-muted-foreground mb-6">
              Вопросы для проверки с указанным ID не существуют
            </p>
            <Link href="/candidate/dashboard">
              <Button variant="outline">Вернуться в личный кабинет</Button>
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (card.status === 'COMPLETED') {
    return (
      <DashboardLayout userType="candidate">
        <div className="mx-auto max-w-6xl space-y-6">
          <DashboardPageHeader className="flex items-center gap-4">
            <Link href="/candidate/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-3xl font-bold tracking-tight">Ответы на вопросы</h1>
          </DashboardPageHeader>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <div className="text-4xl mb-4">✅</div>
                <h3 className="text-xl font-medium mb-2">Вы уже ответили на вопросы</h3>
                <p className="text-muted-foreground mb-6">
                  Вы уже заполнили эту анкету. Работодатель получил ваши ответы и свяжется с вами для дальнейших шагов.
                </p>
                <Link href="/candidate/dashboard">
                  <Button>Вернуться в личный кабинет</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userType="candidate">
      <div className="mx-auto max-w-6xl space-y-6">
        <DashboardPageHeader className="flex items-center gap-4">
          <Link href="/candidate/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Ответьте на вопросы компании</h1>
            {card.match?.vacancy && (
              <p className="text-muted-foreground mt-1">
                Вакансия: {card.match.vacancy.title}
              </p>
            )}
          </div>
        </DashboardPageHeader>

        <CompleteSelfAssessmentForm card={card} onSuccess={handleSuccess} />
      </div>
    </DashboardLayout>
  )
}

