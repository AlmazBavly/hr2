import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import styles from './Dashboard.module.css'

export function DashboardPageHeader({ className, ...props }: ComponentProps<'header'>) {
  return <header className={cn(styles.pageHeader, className)} {...props} />
}
