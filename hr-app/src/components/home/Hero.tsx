import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import styles from './Hero.module.css'
import landing from './Landing.module.css'
import { scoringLevels } from './ScoringSystem'

const criteria = [
  ['React', 4],
  ['TypeScript', 3],
  ['Командная работа', 3],
] as const

const maxScore = scoringLevels.length
const overallScore = 3.3

function ScoreBar({ score }: { score: number }) {
  return (
    <div className={styles.meter} aria-hidden="true">
      {scoringLevels.map(({ score: level }) => (
        <span key={level} className={styles.segment}>
          <span style={{ width: `${Math.min(1, Math.max(0, score - level + 1)) * 100}%` }} />
        </span>
      ))}
    </div>
  )
}

export function Hero() {
  return (
    <section aria-labelledby="landing-title" className={styles.hero}>
      <div className={`${landing.container} ${styles.content} grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-24`}>
        <div className="min-w-0">
          <h1 id="landing-title" className={`${styles.title} max-w-xl text-balance text-4xl leading-[1.08] font-semibold tracking-[-0.035em] sm:text-5xl xl:text-6xl`}>
            Подбор сотрудников по требованиям вакансии
          </h1>
          <p className={`${styles.intro} mt-5 max-w-md text-base leading-relaxed sm:text-lg`}>
            TalentMatch сравнивает резюме с требованиями, показывает совпадения по критериям и помогает перейти к собеседованию.
          </p>
          <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
            <Button asChild size="lg" className={`${landing.primary} ${styles.primary}`}>
              <Link href="/employer/dashboard">Начать подбор сотрудников <ArrowRight aria-hidden="true" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className={`${landing.secondary} ${styles.secondary}`}>
              <Link href="/candidate/dashboard">Войти как кандидат</Link>
            </Button>
          </div>
        </div>

        <div className={styles.preview}>
          <div className={`${styles.result} p-5 sm:p-8`}>
            <h2 className={`${styles.resultLabel} text-sm font-medium`}>Пример совпадения</h2>
            <p className="mt-2 break-words text-xl font-semibold sm:text-2xl">Frontend-разработчик</p>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
              <p>Итог · соответствует требованиям</p>
              <p className="whitespace-nowrap font-medium tabular-nums">{overallScore.toLocaleString('ru-RU')} из {maxScore}</p>
            </div>
            <ScoreBar score={overallScore} />
          </div>
          <dl aria-label="Оценки по критериям вакансии" className={`${landing.rows} px-5 sm:px-8`}>
            {criteria.map(([label, score]) => (
              <div key={label} className="py-4 text-sm">
                <dt className="font-medium">{label}</dt>
                <dd>
                  <div className="mt-1 flex flex-wrap justify-between gap-x-4 gap-y-1">
                    <span className={landing.muted}>{scoringLevels[score - 1].label}</span>
                    <span className="whitespace-nowrap font-medium tabular-nums">{score} из {maxScore}</span>
                  </div>
                  <ScoreBar score={score} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
