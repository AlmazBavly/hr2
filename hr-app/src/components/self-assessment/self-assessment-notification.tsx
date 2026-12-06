'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { SelfAssessmentCard } from '@/types/matching'

interface SelfAssessmentNotificationProps {
  card: SelfAssessmentCard
}

export function SelfAssessmentNotification({ card }: SelfAssessmentNotificationProps) {
  const vacancy = card.match?.vacancy

  return (
    <Card className="border-primary/50 bg-primary/5">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Заполните карту самооценки</CardTitle>
              <Badge variant="outline" className="ml-auto">
                Новое
              </Badge>
            </div>
            <CardDescription>
              {vacancy && (
                <>
                  Работодатель <strong>{vacancy.employer?.companyName || 'Компания'}</strong> просит вас 
                  заполнить карту самооценки для вакансии <strong>{vacancy.title}</strong>.
                </>
              )}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Пожалуйста, заполните все пункты самооценки для продолжения процесса отбора.
          </p>
          <Link href={`/candidate/self-assessment/${card.id}`}>
            <Button>
              Заполнить
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

