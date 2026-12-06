import dashboardStyles from '@/components/dashboard/Dashboard.module.css'
import type { ReactNode } from 'react'

interface CandidateCardProfileProps {
  name: string
  subtitle?: string
  vacancy?: string
  summary?: string
  skills: string[]
  score: ReactNode
  status?: ReactNode
}

export function CandidateCardProfile({ name, subtitle, vacancy, summary, skills, score, status }: CandidateCardProfileProps) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()
  const visibleSkills = skills.slice(0, 4)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-base font-semibold text-[color:var(--talentmatch-lilac)]">
            {initials}
          </span>
          <div className="min-w-0">
            <h3 className="break-words text-xl font-semibold">{name}</h3>
            {subtitle && <p className="break-words text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">{score}</div>
      </div>

      {(vacancy || summary || visibleSkills.length > 0 || status) && (
        <dl className={`${dashboardStyles.detailRow} divide-y divide-[#dfd1e4] px-3 text-sm sm:px-4`}>
          {vacancy && <Detail label="Вакансия">{vacancy}</Detail>}
          {summary && <Detail label="О кандидате"><p className="line-clamp-3">{summary}</p></Detail>}
          {visibleSkills.length > 0 && (
            <Detail label="Навыки">
              <ul className="flex flex-wrap gap-1.5">
                {visibleSkills.map((skill, index) => (
                  <li key={index} className="max-w-full break-words rounded-md bg-[#eddbf3] px-2 py-0.5 text-[#493253]">{skill}</li>
                ))}
                {skills.length > visibleSkills.length && <li className="px-1 py-0.5">+{skills.length - visibleSkills.length}</li>}
              </ul>
            </Detail>
          )}
          {status && <Detail label="Статус">{status}</Detail>}
        </dl>
      )}
    </div>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid items-baseline gap-1 py-2.5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words font-medium">{children}</dd>
    </div>
  )
}
