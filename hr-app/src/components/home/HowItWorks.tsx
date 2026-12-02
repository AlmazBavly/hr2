import { ClipboardList, ListChecks, Mail, Search } from 'lucide-react'
import styles from './Landing.module.css'

const steps = [
  {
    icon: ClipboardList,
    title: 'Разместите резюме и вакансию',
    text: 'Кандидат указывает опыт и навыки. Работодатель задаёт требования и их важность.',
  },
  {
    icon: Search,
    title: 'Посмотрите совпадения',
    text: 'TalentMatch сравнивает резюме с требованиями и показывает совпадения от 3 баллов.',
  },
  {
    icon: ListChecks,
    title: 'Уточните опыт',
    text: 'Работодатель может отправить вопросы для самооценки, а кандидат ответит на них в кабинете.',
  },
  {
    icon: Mail,
    title: 'Договоритесь о собеседовании',
    text: 'Работодатель отправляет приглашение. Кандидат может принять или отклонить его.',
  },
]

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className={`${styles.section}`}>
      <div className={`${styles.container} grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16`}>
        <div>
          <h2 id="how-it-works-heading" className={styles.heading}>
            Как проходит подбор
          </h2>
          <p className={`${styles.muted} mt-4 max-w-sm leading-relaxed`}>
            От первого совпадения до приглашения на собеседование.
          </p>
        </div>
        <ol className="border-t border-[color:var(--landing-line)]">
          {steps.map(({ icon: Icon, title, text }) => (
            <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 border-b border-[color:var(--landing-line)] py-4 sm:py-5">
              <Icon className={`${styles.accent} mt-1 size-[18px]`} strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h3 className="font-semibold sm:text-lg">{title}</h3>
                <p className={`${styles.muted} mt-1 max-w-prose text-sm leading-relaxed sm:text-base`}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
