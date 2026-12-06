'use client'

import { Card } from '@/components/ui/card'

export function Monetization() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <Card className="p-8 bg-secondary border-border/50">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-3xl font-bold text-foreground text-center mb-8">
              Модели монетизации
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  💼
                </div>
                <h4 className="font-semibold text-foreground mb-2">Подписка</h4>
                <p className="text-sm text-muted-foreground">
                  Ежемесячный/годовой доступ для работодателей к базе кандидатов
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-accent rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  🔌
                </div>
                <h4 className="font-semibold text-foreground mb-2">API интеграция</h4>
                <p className="text-sm text-muted-foreground">
                  White-label решения и интеграция с корпоративными HRM системами
                </p>
              </div>

              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                  📊
                </div>
                <h4 className="font-semibold text-foreground mb-2">Аналитика</h4>
                <p className="text-sm text-muted-foreground">
                  Продажа агрегированных данных о рынке труда крупным игрокам
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}
