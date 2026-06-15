import type { ReactNode } from 'react'
import { clsx } from 'clsx'

interface Props {
  label: string
  value: string | number
  subtext?: string
  icon: ReactNode
  accent?: 'green' | 'red' | 'orange' | 'blue' | 'default'
}

const iconClass = {
  green: 'text-[var(--color-accept)]',
  red: 'text-[var(--color-drop)]',
  orange: 'text-[var(--color-reject)]',
  blue: 'text-[var(--color-accent)]',
  default: 'text-[var(--color-text-dim)]',
}

export function StatsCard({ label, value, subtext, icon, accent = 'default' }: Props) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--color-text-muted)] tracking-wide">
          {label}
        </span>
        <span className={clsx('opacity-70', iconClass[accent])}>{icon}</span>
      </div>
      <div>
        <div className="text-3xl font-semibold text-[var(--color-text)]">{value}</div>
        {subtext && (
          <div className="text-xs text-[var(--color-text-dim)] mt-1">{subtext}</div>
        )}
      </div>
    </div>
  )
}
