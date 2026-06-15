import type { RuleAction } from '../types/unifi'
import { CheckCircle, XCircle, MinusCircle } from 'lucide-react'
import { clsx } from 'clsx'

interface Props {
  action: RuleAction
  size?: 'sm' | 'md'
}

const config = {
  accept: {
    label: 'ACCEPT',
    icon: CheckCircle,
    class: 'bg-[var(--color-accept-bg)] text-[var(--color-accept)] border border-[var(--color-accept-border)]',
  },
  drop: {
    label: 'DROP',
    icon: XCircle,
    class: 'bg-[var(--color-drop-bg)] text-[var(--color-drop)] border border-[var(--color-drop-border)]',
  },
  reject: {
    label: 'REJECT',
    icon: MinusCircle,
    class: 'bg-[var(--color-reject-bg)] text-[var(--color-reject)] border border-[var(--color-reject-border)]',
  },
}

export function RuleBadge({ action, size = 'md' }: Props) {
  const cfg = config[action] ?? config.drop
  const Icon = cfg.icon
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded font-mono font-semibold tracking-wider',
        cfg.class,
        size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-xs',
      )}
    >
      <Icon size={size === 'sm' ? 10 : 12} />
      {cfg.label}
    </span>
  )
}
