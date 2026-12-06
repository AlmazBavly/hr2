'use client'

import { useState } from 'react'
import { formatCount } from './analytics'
import styles from './AnalyticsTrend.module.css'

export type AnalyticsPeriod = 7 | 30
const dayFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
const fullDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

interface Day {
  date: Date
  count: number
}

export function selectAnalyticsPeriod<T>(
  events: T[],
  timestamp: (event: T) => string,
  period: AnalyticsPeriod,
  referenceDate: Date,
) {
  const end = new Date(referenceDate)
  end.setHours(0, 0, 0, 0)
  const days: Day[] = Array.from({ length: period }, (_, index) => {
    const date = new Date(end)
    date.setDate(end.getDate() - period + 1 + index)
    return { date, count: 0 }
  })
  const byDate = new Map(days.map((day) => [day.date.getTime(), day]))
  const rows = events.filter((event) => {
    const date = new Date(timestamp(event))
    const day = byDate.get(date.setHours(0, 0, 0, 0))
    if (day) day.count += 1
    return !!day
  })
  return { days, rows }
}

export function PeriodPicker({
  value, onChange,
}: {
  value: AnalyticsPeriod
  onChange: (value: AnalyticsPeriod) => void
}) {
  return (
    <div className={styles.period} role="group" aria-label="Период статистики">
      {([7, 30] as const).map((days) => (
        <button key={days} type="button" aria-pressed={value === days} onClick={() => onChange(days)}>
          {days} дней
        </button>
      ))}
    </div>
  )
}

export function AnalyticsTrend({ days, label }: { days: Day[]; label: string }) {
  const [selected, setSelected] = useState<number | null>(null)
  const index = Math.min(selected ?? days.length - 1, days.length - 1)
  const active = days[index]
  const peak = Math.max(...days.map(({ count }) => count))
  const step = Math.max(1, Math.ceil(peak / 4))
  const intervals = Math.max(1, Math.ceil(peak / step))
  const limit = step * intervals
  const getX = (day: number) => ((day + 0.5) / days.length) * 100
  const getY = (count: number) => 100 - (count / limit) * 100
  const line = days.map(({ count }, day) => `${getX(day)},${getY(count)}`).join(' ')
  const guides = Array.from({ length: intervals + 1 }, (_, index) => (intervals - index) * step)

  return (
    <figure className={styles.figure} aria-label={label}>
      <div className={styles.scale} aria-hidden="true">
        {guides.map((value) => <span key={value}>{formatCount(value)}</span>)}
      </div>
      <div className={styles.plot}>
        <div className={styles.grid} aria-hidden="true">
          {guides.map((value) => <span key={value} />)}
        </div>
        <svg className={styles.svg} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={`${getX(0)},100 ${line} ${getX(days.length - 1)},100`} className={styles.area} />
          <polyline points={line} className={styles.line} vectorEffect="non-scaling-stroke" />
          <line x1={getX(index)} x2={getX(index)} y1={0} y2={100} className={styles.guide} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className={styles.point} style={{ left: `${getX(index)}%`, top: `${getY(active.count)}%` }} aria-hidden="true" />
        <input
          className={styles.scrubber}
          type="range"
          min={0}
          max={days.length - 1}
          value={index}
          aria-label={`${label}: выбрать день`}
          aria-valuetext={`${fullDate.format(active.date)}: ${formatCount(active.count)}`}
          onChange={(event) => setSelected(event.currentTarget.valueAsNumber)}
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse') return
            const box = event.currentTarget.getBoundingClientRect()
            const day = Math.floor(((event.clientX - box.left) / box.width) * days.length)
            setSelected(Math.max(0, Math.min(day, days.length - 1)))
          }}
        />
      </div>
      <div className={styles.dates} aria-hidden="true">
        {[0, Math.floor((days.length - 1) / 2), days.length - 1].map((day) => (
          <span key={day}>{dayFormat.format(days[day].date)}</span>
        ))}
      </div>
      <figcaption className={styles.readout} aria-hidden="true">
        <time>{fullDate.format(active.date)}</time>
        <strong>{formatCount(active.count)}</strong>
      </figcaption>
    </figure>
  )
}
