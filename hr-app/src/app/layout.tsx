import type { Metadata } from 'next'
import { Providers } from './providers'
import './globals.css'
import { Toaster } from "@/components/ui/toast"

export const metadata: Metadata = {
  title: 'TalentMatch - Платформа подбора персонала',
  description: 'Автоматизированная платформа с объективной оценкой кандидатов',
  icons: {
    icon: [{ url: '/favicon.ico' }],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="bg-background text-foreground page-transition" suppressHydrationWarning>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}