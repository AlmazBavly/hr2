import styles from './Landing.module.css'

export const scoringLevels = [
  { score: 1, label: 'Не соответствует' },
  { score: 2, label: 'Соответствует частично' },
  { score: 3, label: 'Соответствует' },
  { score: 4, label: 'Превышает требования' },
]

export function ScoringSystem() {
  return (
    <section aria-labelledby="scoring-heading" className={`${styles.section} ${styles.cream}`}>
      <div className={`${styles.container} grid items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16`}>
        <div>
          <h2 id="scoring-heading" className={styles.heading}>
            Из чего складывается оценка
          </h2>
          <p className={`${styles.muted} mt-4 max-w-prose leading-relaxed`}>
            Каждый критерий получает от 1 до 4 баллов. Чем важнее требование для работодателя, тем больше его вклад в общий балл.
          </p>
        </div>
        <div className={styles.panel}>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-t-2xl bg-[var(--landing-line)] sm:grid-cols-4">
            {scoringLevels.map(({ score, label }) => (
              <div key={score} className={`${score >= 3 ? styles.qualifies : 'bg-[var(--landing-paper)]'} p-4`}>
                <dt className="text-2xl font-semibold tabular-nums">{score}</dt>
                <dd className="mt-1 text-sm leading-snug">{label}</dd>
              </div>
            ))}
          </dl>
          <div className={`space-y-2 border-t border-[color:var(--landing-line)] p-4 text-sm leading-relaxed sm:p-5 ${styles.muted}`}>
            <p>Совпадения появляются в кабинете при итоговой оценке от 3 баллов.</p>
            <p>Если обязательное требование получает 1 балл, итоговая оценка тоже равна 1.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
