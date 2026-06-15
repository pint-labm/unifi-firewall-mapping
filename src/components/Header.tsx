import { RefreshCw, AlertTriangle } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import type { Host, Site } from '../types/unifi'
import { clsx } from 'clsx'

interface Props {
  title: string
  hosts: Host[]
  sites: Site[]
  selectedHostId: string | null
  selectedSiteId: string | null
  onHostChange: (id: string) => void
  onSiteChange: (id: string) => void
  demoMode: boolean
}

export function Header({
  title,
  hosts,
  sites,
  selectedHostId,
  selectedSiteId,
  onHostChange,
  onSiteChange,
  demoMode,
}: Props) {
  const qc = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  async function handleRefresh() {
    setRefreshing(true)
    await qc.invalidateQueries()
    setTimeout(() => setRefreshing(false), 600)
  }

  return (
    <header className="flex items-center justify-between px-6 py-3.5 border-b border-[var(--color-border)] bg-[var(--color-surface)] sticky top-0 z-10">
      <h1 className="text-base font-semibold text-[var(--color-text)]">{title}</h1>
      <div className="flex items-center gap-3">
        {demoMode && (
          <span className="flex items-center gap-1.5 text-xs text-[var(--color-reject)] bg-[var(--color-reject-bg)] border border-[var(--color-reject-border)] rounded px-2 py-1">
            <AlertTriangle size={12} />
            Demo mode
          </span>
        )}
        {hosts.length > 0 && (
          <select
            value={selectedHostId ?? ''}
            onChange={(e) => onHostChange(e.target.value)}
            className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-1.5 text-sm text-[var(--color-text)] cursor-pointer focus:outline-none focus:border-[var(--color-accent)]"
          >
            <option value="">Select host…</option>
            {hosts.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.model ?? h.type})
              </option>
            ))}
          </select>
        )}
        {sites.length > 0 && (
          <select
            value={selectedSiteId ?? ''}
            onChange={(e) => onSiteChange(e.target.value)}
            className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-1.5 text-sm text-[var(--color-text)] cursor-pointer focus:outline-none focus:border-[var(--color-accent)]"
          >
            <option value="">Select site…</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
        <button
          onClick={handleRefresh}
          className="p-1.5 rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] transition-colors cursor-pointer"
          aria-label="Refresh data"
        >
          <RefreshCw size={15} className={clsx(refreshing && 'animate-spin')} />
        </button>
      </div>
    </header>
  )
}

// Need useState imported
import { useState } from 'react'
