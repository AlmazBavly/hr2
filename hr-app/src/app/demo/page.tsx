'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Briefcase, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { signInToDemo } from '@/lib/test-auth'

const enabled = process.env.NEXT_PUBLIC_ENABLE_DEMO === 'true'
const persistent = process.env.NEXT_PUBLIC_PERSISTENT_DEMO === 'true'

const roles = [
  { id: 'candidate', name: 'Войти как кандидат', icon: Users },
  { id: 'employer', name: 'Войти как работодатель', icon: Briefcase },
] as const

export default function DemoLoginPage() {
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function enterDemo(role: (typeof roles)[number]['id']) {
    setFailed(false)
    setPending(true)
    try {
      if (!await signInToDemo(role)) throw new Error('Demo sign-in failed')
      window.location.assign(`/${role}/dashboard`)
    } catch {
      setFailed(true)
      setPending(false)
    }
  }

  return (
    <main className="min-h-svh bg-[hsl(var(--tm-cream))] px-4 py-8 text-[hsl(var(--tm-ink))]">
      <div className="mx-auto max-w-lg space-y-4">
        <Button asChild variant="link" className="px-0 text-[hsl(var(--tm-deep-green))]">
          <Link href="/"><ArrowLeft aria-hidden="true" /> На главную</Link>
        </Button>
        <Card className="space-y-5 rounded-2xl bg-[hsl(var(--tm-paper))] p-5 sm:p-8">
          <h1 className="text-3xl font-bold tracking-tight">Демо TalentMatch</h1>
          <p className="text-sm text-[hsl(var(--tm-muted-ink))]">
            {enabled
              ? persistent
                ? 'Выберите роль. Изменения в демо-аккаунтах сохраняются в локальной базе.'
                : 'Доступен просмотр интерфейса с примерами данных. Для полного сценария запустите npm run dev:local.'
              : 'Демо-вход отключён. Войдите в свой аккаунт или зарегистрируйтесь.'}
          </p>
          {enabled ? (
            <div className="grid gap-3">
              {roles.map(({ id, name, icon: Icon }) => (
                <Button key={id} type="button" disabled={pending} onClick={() => enterDemo(id)}
                  className="bg-[hsl(var(--tm-amber))] text-[hsl(var(--tm-ink))] hover:bg-[hsl(var(--tm-amber-hover))]">
                  <Icon aria-hidden="true" /> {name}
                </Button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline"><Link href="/auth/candidate/login">Кандидат</Link></Button>
              <Button asChild variant="outline"><Link href="/auth/employer/login">Работодатель</Link></Button>
            </div>
          )}
          {failed && <p role="alert" className="text-sm text-destructive">{persistent
            ? 'Не удалось войти. Проверьте запуск API и PostgreSQL.'
            : 'Не удалось открыть демо-кабинет. Разрешите сайту сохранять данные в браузере и попробуйте снова.'}</p>}
        </Card>
      </div>
    </main>
  )
}
