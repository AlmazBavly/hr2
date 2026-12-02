'use client'

import { Users, Building2, CheckCircle2, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const stats = [
  {
    icon: Users,
    number: '1,250+',
    label: 'Кандидатов',
    description: 'Активных пользователей',
    color: 'text-primary',
  },
  {
    icon: Building2,
    number: '340+',
    label: 'Компаний',
    description: 'Доверяют платформе',
    color: 'text-accent',
  },
  {
    icon: CheckCircle2,
    number: '94%',
    label: 'Успешных матчей',
    description: 'Точность подбора',
    color: 'text-green-600',
  },
  {
    icon: TrendingUp,
    number: '40ч',
    label: 'Экономия времени',
    description: 'В месяц на отборе',
    color: 'text-primary-light',
  },
]

const testimonial = {
  quote: 'Эта платформа сэкономила нам 40 часов в месяц на отборе кандидатов. Объективная система оценок помогает быстро находить подходящих специалистов.',
  author: 'Сергей Петров',
  role: 'Рекрутер',
  company: 'Яндекс',
}

export function SocialProof() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-12">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center border-border/50 hover:border-primary transition-colors">
              <CardContent className="p-6">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-background mb-3 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-foreground mb-1">
                  {stat.number}
                </div>
                <div className="text-sm font-semibold text-foreground mb-1">
                  {stat.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {stat.description}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Отзыв */}
        <Card className="max-w-4xl mx-auto bg-background/80 backdrop-blur border-border/50">
          <CardContent className="p-8 md:p-10">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {testimonial.author.split(' ').map(n => n[0]).join('')}
                </div>
              </div>
              <div className="flex-1">
                <p className="text-lg md:text-xl text-foreground mb-4 leading-relaxed italic">
                  &quot;{testimonial.quote}&quot;
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="font-semibold text-foreground">
                      {testimonial.author}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}, {testimonial.company}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <CheckCircle2 key={i} className="w-5 h-5 text-accent fill-accent" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

