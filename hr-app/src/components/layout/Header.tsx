'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import styles from '@/components/home/Landing.module.css'

const sectionLinks = [
  { href: '#how-it-works', label: 'Как работает' },
  { href: '#features', label: 'Преимущества' },
]

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const demoEnabled = process.env.NEXT_PUBLIC_ENABLE_DEMO === 'true'
  const links = demoEnabled ? [...sectionLinks, { href: '/demo', label: 'Демо' }] : sectionLinks

  return (
    <header
      className="sticky top-0 z-50 border-b border-[color:var(--landing-line)] bg-[var(--landing-paper)]"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !mobileMenuOpen) return
        setMobileMenuOpen(false)
        menuToggle.current?.focus()
      }}
    >
      <div className={`${styles.container} flex h-16 items-center justify-between gap-4`}>
        <Link href="/" className="flex items-center gap-2 rounded-md font-semibold">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-lg bg-[var(--landing-green)] text-[color:var(--landing-paper)]">HR</span>
          <span className="text-xl">TalentMatch</span>
        </Link>

        <nav aria-label="Разделы главной" className="hidden items-center gap-5 lg:flex">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className={styles.navLink}>{label}</Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link href="/candidate/dashboard" className={styles.navLink}>Кандидату</Link>
          <Button asChild size="sm" variant="outline" className={styles.secondary}>
            <Link href="/employer/dashboard">Работодателю</Link>
          </Button>
        </div>

        <button
          ref={menuToggle}
          type="button"
          className="grid size-11 place-items-center rounded-lg lg:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={mobileMenuOpen}
          aria-controls="landing-mobile-nav"
        >
          {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <div id="landing-mobile-nav" hidden={!mobileMenuOpen} className="border-t border-[color:var(--landing-line)] lg:hidden">
        <nav aria-label="Навигация по главной" className={`${styles.container} grid gap-1 py-3`}>
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>
              {label}
            </Link>
          ))}
          <Link href="/candidate/dashboard" className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>Кандидату</Link>
          <Link href="/employer/dashboard" className={styles.navLink} onClick={() => setMobileMenuOpen(false)}>Работодателю</Link>
        </nav>
      </div>
    </header>
  )
}
