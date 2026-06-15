import { clsx } from 'clsx'

interface Props {
  rows?: number
  className?: string
}

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        'rounded bg-[var(--color-surface-2)] animate-pulse',
        className,
      )}
    />
  )
}

export function SkeletonTable({ rows = 6 }: Props) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 items-center px-4 py-3 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-subtle)]">
          <Shimmer className="h-4 w-6" />
          <Shimmer className="h-4 flex-1" />
          <Shimmer className="h-6 w-20 rounded" />
          <Shimmer className="h-4 w-24" />
          <Shimmer className="h-4 w-24" />
          <Shimmer className="h-4 w-16" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonCards({ rows = 4 }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-xl border border-[var(--color-border-subtle)] p-5 space-y-3 bg-[var(--color-surface)]">
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-8 w-16" />
          <Shimmer className="h-3 w-32" />
        </div>
      ))}
    </div>
  )
}
