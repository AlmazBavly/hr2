import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import styles from './Hero.module.css'
import landing from './Landing.module.css'

const criteria = [
  ['React', 4],
  ['TypeScript', 3],
  ['Командная работа', 3],
] as const

export function Hero() {
  return (
    <section aria-labelledby="landing-title" className={styles.hero}>
      <div className={`${landing.container} grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16 lg:py-24`}>
        <div className="min-w-0">
          <h1 id="landing-title" className="max-w-xl text-balance text-4xl leading-[1.08] font-semibold tracking-[-0.035em] sm:text-5xl xl:text-6xl">
            Подбор сотрудников по требованиям вакансии
          </h1>
          <p className={`${landing.muted} mt-5 max-w-md text-base leading-relaxed sm:text-lg`}>
            TalentMatch сравнивает резюме с требованиями, показывает совпадения по критериям и помогает перейти к собеседованию.
          </p>
          <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
            <Button asChild size="lg" className={landing.primary}>
              <Link href="/employer/dashboard">Начать подбор сотрудников <ArrowRight aria-hidden="true" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className={landing.secondary}>
              <Link href="/candidate/dashboard">Войти как кандидат</Link>
            </Button>
          </div>
        </div>

        <div className={styles.preview}>
          <div className={`${styles.result} flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8`}>
            <div className="min-w-0">
              <h2 className={`${styles.resultLabel} text-sm font-medium`}>Пример совпадения</h2>
              <p className="mt-2 break-words text-xl font-semibold sm:text-2xl">Frontend-разработчик</p>
            </div>
            <p className="whitespace-nowrap tabular-nums">
              <span className="text-4xl leading-none font-semibold">3,3</span>
              <span className="ml-1 text-sm">из 4</span>
            </p>
          </div>
          <dl className={`${landing.rows} px-5 sm:px-8`}>
            {criteria.map(([label, score]) => (
              <div key={label} className="flex items-center justify-between gap-3 py-4 text-sm">
                <dt>{label}</dt>
                <dd className="shrink-0 font-medium tabular-nums">{score} из 4</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
