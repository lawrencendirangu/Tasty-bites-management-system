import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function StatCard({
  title,
  value,
  delta,
  hint,
  icon,
  to,
}: {
  title: string
  value: string
  delta?: string
  hint?: string
  icon?: ReactNode
  to?: string
}) {
  const card = (
    <article className="glass reveal group rounded-2xl border border-sky-500/15 p-4 transition duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:border-amber-400/30 hover:shadow-[0_18px_45px_-24px_rgba(251,191,36,0.6)]">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        {icon ? <span className="text-sky-200 transition group-hover:text-amber-200">{icon}</span> : null}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-50 transition group-hover:text-amber-50">{value}</p>
      {delta ? <p className="mt-1 text-sm text-emerald-300 transition group-hover:text-emerald-200">{delta}</p> : null}
      {hint ? <p className="mt-1 text-sm text-amber-300 transition group-hover:text-amber-200">{hint}</p> : null}
    </article>
  )

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/50 rounded-2xl">
        {card}
      </Link>
    )
  }

  return card
}
