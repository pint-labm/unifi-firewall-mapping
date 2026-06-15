import type { ReactNode } from 'react'

interface Props {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="text-[var(--color-text-dim)] opacity-60">{icon}</div>
      <div>
        <p className="text-[var(--color-text)] font-semibold text-lg">{title}</p>
        <p className="text-[var(--color-text-muted)] text-sm mt-1 max-w-xs">{description}</p>
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
