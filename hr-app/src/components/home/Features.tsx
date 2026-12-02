import Link from 'next/link'
import { ArrowRight, Briefcase, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import styles from './Landing.module.css'

const roles = [
  {
    icon: FileText,
    title: 'Кандидату',
    actions: ['Создать резюме и найти подходящие вакансии.', 'Сохранить интересные вакансии и посмотреть оценки по критериям.', 'Ответить на самооценку и приглашения.'],
    href: '/candidate/dashboard',
    link: 'Открыть кабинет кандидата',
  },
  {
    icon: Briefcase,
    title: 'Работодателю',
    actions: ['Опубликовать вакансию и указать требования.', 'Сравнить резюме и при необходимости отправить самооценку.', 'Пригласить кандидата и проверить статус приглашения.'],
    href: '/employer/dashboard',
    link: 'Открыть кабинет работодателя',
  },
]

export function Features() {
  return (
    <section aria-labelledby="features-heading" className={`${styles.section}`}>
      <div className={styles.container}>
        <h2 id="features-heading" className={styles.heading}>
          Что можно делать в кабинете
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:gap-6">
          {roles.map(({ icon: Icon, title, actions, href, link }) => (
            <div key={href} className={`${styles.panel} flex flex-col items-start gap-4 p-5 sm:p-6`}>
              <div className="flex items-center gap-3">
                <span className={`${styles.qualifies} grid size-10 shrink-0 place-items-center rounded-md`}>
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="text-xl font-semibold">{title}</h3>
              </div>
              <ul className={`${styles.muted} list-disc space-y-2 pl-5 leading-relaxed`}>
                {actions.map((action) => <li key={action}>{action}</li>)}
              </ul>
              <Button asChild variant="outline" className={`${styles.secondary} mt-auto h-auto w-full sm:w-fit`}>
                <Link href={href}>{link} <ArrowRight strokeWidth={1.5} aria-hidden="true" /></Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
