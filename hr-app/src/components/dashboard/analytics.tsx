import styles from './Dashboard.module.css'

export const formatCount = new Intl.NumberFormat('ru-RU').format

export function AnalyticsMetrics({ items }: { items: { label: string; value: number }[] }) {
  return (
    <dl className={`${styles.panel} grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 sm:p-5`}>
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0 border-l border-border pl-3 sm:pl-4">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{formatCount(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

export function AnalyticsBars({
  items,
  maximum,
}: {
  items: { label: string; value: number; highlight?: boolean }[]
  maximum: number
}) {
  return (
    <dl className="grid gap-3">
      {items.map(({ label, value, highlight }) => (
        <div key={label} className="grid grid-cols-[minmax(5.5rem,1fr)_minmax(3rem,3fr)] items-center gap-3 text-sm">
          <dt className="break-words">{label}</dt>
          <dd className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="h-2 overflow-hidden rounded-sm bg-muted" aria-hidden="true">
              <div
                className={`h-full rounded-sm ${highlight ? 'bg-primary' : 'bg-muted-foreground/65'}`}
                style={{ width: `${maximum > 0 ? (value / maximum) * 100 : 0}%` }}
              />
            </div>
            <span className="min-w-6 text-right font-medium tabular-nums">{formatCount(value)}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
