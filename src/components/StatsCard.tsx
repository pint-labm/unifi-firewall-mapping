import type { ReactNode } from 'react'
import { clsx } from 'clsx'

interface Props {
  label: string
  value: string | number
  subtext?: string
  icon: ReactNode
  accent?: 'green' | 'red' | 'orange' | 'blue' | 'default'
}

const accentClass = {
  green: 'border-[var(--color-accept-border)] bg-[var(--color-accept-bg)]',
  red: 'border-[var(--color-drop-border)] bg-[var(--color-drop-bg)]',
  orange: 'border-[var(--color-reject-border)] bg-[var(--color-reject-bg)]',
  blue: 'border-[var(--color-accent-border)] bg-[var(--color-accent-bg)]',
  default: 'border-[var(--color-border)] bg-[var(--color-surface-2)]',
}

const iconClass = {
  green: 'text-[var(--color-accept)]',
  red: 'text-[var(--color-drop)]',
  orange: 'text-[var(--color-reject)]',
  blue: 'text-[var(--color-accent)]',
  default: 'text-[var(--color-text-muted)]',
}

export function StatsCard({ label, value, subtext, icon, accent = 'default' }: Props) {
  return (
    <div
      className={clsx(
        'rounded-xl border p-5 flex flex-col gap-3',
        accentClass[accent],
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[var(--color-text-muted)] text-sm font-medium tracking-wide uppercase">
          {label}
        </span>
        <span className={clsx('opacity-80', iconClass[accent])}>{icon}</span>
      </div>
      <div>
        <div className="text-3xl font-bold text-[var(--color-text)] font-mono">{value}</div>
        {subtext && (
          <div className="text-xs text-[var(--color-text-dim)] mt-1">{subtext}</div>
        )}
      </div>
    </div>
  )
}
