import Link from 'next/link'
import styles from '@/components/home/Landing.module.css'

const accounts = [
  { role: 'candidate', title: 'Кандидатам' },
  { role: 'employer', title: 'Работодателям' },
]

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} py-10 sm:py-12`}>
        <div className="grid gap-6 sm:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Link href="/" className={`${styles.footerBrand} inline-flex min-h-11 items-center text-xl font-semibold`}>TalentMatch</Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/85">Подбор сотрудников по требованиям вакансии.</p>
            <Link href="/#how-it-works" className="inline-flex min-h-11 items-center text-sm text-white/85">Как работает подбор</Link>
          </div>
          {accounts.map(({ role, title }) => (
            <nav key={role} aria-label={title}>
              <h2 className="mb-1 font-semibold">{title}</h2>
              <ul className="text-sm text-white/85">
                <li><Link className="inline-flex min-h-11 items-center" href={`/auth/${role}/register`}>Регистрация</Link></li>
                <li><Link className="inline-flex min-h-11 items-center" href={`/auth/${role}/login`}>Вход</Link></li>
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-6 border-t border-white/20 pt-5 text-sm text-white/85">© TalentMatch</p>
      </div>
    </footer>
  )
}
