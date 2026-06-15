import { useState, useMemo } from 'react'
import { ChevronUp, ChevronDown, Search, Filter, ChevronRight } from 'lucide-react'
import { clsx } from 'clsx'
import type { FirewallPolicy, RuleAction } from '../types/unifi'
import { RuleBadge } from './RuleBadge'

type SortKey = 'index' | 'name' | 'action' | 'protocol' | 'source' | 'destination'
type SortDir = 'asc' | 'desc'

interface Props {
  policies: FirewallPolicy[]
  onSelect?: (policy: FirewallPolicy) => void
}

export function FirewallTable({ policies, onSelect }: Props) {
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState<RuleAction | 'all'>('all')
  const [filterEnabled, setFilterEnabled] = useState<'all' | 'enabled' | 'disabled'>('all')
  const [filterZone, setFilterZone] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('index')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [selected, setSelected] = useState<string | null>(null)

  const zones = useMemo(() => {
    const set = new Set<string>()
    policies.forEach((p) => {
      if (p.source.zoneName) set.add(p.source.zoneName)
      if (p.destination.zoneName) set.add(p.destination.zoneName)
    })
    return Array.from(set).sort()
  }, [policies])

  const filtered = useMemo(() => {
    let list = policies
    const q = search.toLowerCase()
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q) ||
          (p.source.zoneName ?? '').toLowerCase().includes(q) ||
          (p.destination.zoneName ?? '').toLowerCase().includes(q),
      )
    }
    if (filterAction !== 'all') list = list.filter((p) => p.action === filterAction)
    if (filterEnabled === 'enabled') list = list.filter((p) => p.enabled)
    if (filterEnabled === 'disabled') list = list.filter((p) => !p.enabled)
    if (filterZone !== 'all') {
      list = list.filter(
        (p) => p.source.zoneName === filterZone || p.destination.zoneName === filterZone,
      )
    }
    return [...list].sort((a, b) => {
      let av: string | number = 0
      let bv: string | number = 0
      if (sortKey === 'index') { av = a.index; bv = b.index }
      else if (sortKey === 'name') { av = a.name; bv = b.name }
      else if (sortKey === 'action') { av = a.action; bv = b.action }
      else if (sortKey === 'protocol') { av = a.protocol; bv = b.protocol }
      else if (sortKey === 'source') { av = a.source.zoneName ?? ''; bv = b.source.zoneName ?? '' }
      else if (sortKey === 'destination') { av = a.destination.zoneName ?? ''; bv = b.destination.zoneName ?? '' }
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [policies, search, filterAction, filterEnabled, filterZone, sortKey, sortDir])

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronUp size={12} className="opacity-30" />
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
  }

  function handleRowClick(p: FirewallPolicy) {
    setSelected(selected === p.id ? null : p.id)
    onSelect?.(p)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Filters bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-dim)]" />
          <input
            type="search"
            placeholder="Search rules…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg pl-9 pr-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-accent)]"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-[var(--color-text-dim)]" />
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value as RuleAction | 'all')}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] cursor-pointer"
          >
            <option value="all">All actions</option>
            <option value="accept">Accept</option>
            <option value="drop">Drop</option>
            <option value="reject">Reject</option>
          </select>
          <select
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value)}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] cursor-pointer"
          >
            <option value="all">All zones</option>
            {zones.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <select
            value={filterEnabled}
            onChange={(e) => setFilterEnabled(e.target.value as typeof filterEnabled)}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] cursor-pointer"
          >
            <option value="all">All rules</option>
            <option value="enabled">Enabled</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
        <div className="text-xs text-[var(--color-text-dim)] ml-auto font-mono">
          {filtered.length} / {policies.length} rules
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
                {([
                  ['#', 'index', 'w-10 text-center'],
                  ['Name', 'name', 'min-w-48'],
                  ['Action', 'action', 'w-28'],
                  ['Protocol', 'protocol', 'w-24'],
                  ['Source', 'source', 'w-32'],
                  ['Destination', 'destination', 'w-32'],
                  ['Log', null, 'w-12 text-center'],
                ] as [string, SortKey | null, string][]).map(([label, col, cls]) => (
                  <th
                    key={label}
                    onClick={() => col && toggleSort(col)}
                    className={clsx(
                      'px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-dim)] uppercase tracking-wider select-none',
                      cls,
                      col && 'cursor-pointer hover:text-[var(--color-text-muted)]',
                    )}
                  >
                    <span className="inline-flex items-center gap-1">
                      {label}
                      {col && <SortIcon col={col} />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-[var(--color-text-dim)] text-sm">
                    No rules match the current filters
                  </td>
                </tr>
              ) : (
                filtered.map((policy, idx) => (
                  <PolicyRow
                    key={policy.id}
                    policy={policy}
                    isSelected={selected === policy.id}
                    isEven={idx % 2 === 0}
                    onClick={() => handleRowClick(policy)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function PolicyRow({
  policy,
  isSelected,
  isEven,
  onClick,
}: {
  policy: FirewallPolicy
  isSelected: boolean
  isEven: boolean
  onClick: () => void
}) {
  return (
    <>
      <tr
        onClick={onClick}
        className={clsx(
          'border-b border-[var(--color-border-subtle)] cursor-pointer transition-colors',
          isEven ? 'bg-[var(--color-bg)]' : 'bg-[var(--color-surface)]',
          isSelected && '!bg-[var(--color-accent-bg)] border-[var(--color-accent-border)]',
          !policy.enabled && 'opacity-40',
          'hover:bg-[var(--color-surface-2)]',
        )}
      >
        <td className="px-4 py-3 text-center font-mono text-xs text-[var(--color-text-dim)]">
          {policy.index}
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            <span className={clsx('font-medium', policy.enabled ? 'text-[var(--color-text)]' : 'text-[var(--color-text-dim)]')}>
              {policy.name}
            </span>
            {isSelected && <ChevronRight size={14} className="text-[var(--color-accent)] ml-auto" />}
          </div>
        </td>
        <td className="px-4 py-3">
          <RuleBadge action={policy.action} size="sm" />
        </td>
        <td className="px-4 py-3 font-mono text-xs text-[var(--color-text-muted)] uppercase">
          {policy.protocol}
        </td>
        <td className="px-4 py-3">
          <ZoneCell
            zoneName={policy.source.zoneName}
            addresses={policy.source.addresses}
          />
        </td>
        <td className="px-4 py-3">
          <ZoneCell
            zoneName={policy.destination.zoneName}
            addresses={policy.destination.addresses}
            ports={policy.destination.ports}
          />
        </td>
        <td className="px-4 py-3 text-center">
          {policy.logging ? (
            <span className="inline-block w-2 h-2 rounded-full bg-[var(--color-accept)]" title="Logging on" />
          ) : (
            <span className="inline-block w-2 h-2 rounded-full bg-[var(--color-border)]" title="Logging off" />
          )}
        </td>
      </tr>
      {isSelected && (
        <tr className="bg-[var(--color-accent-bg)] border-b border-[var(--color-accent-border)]">
          <td colSpan={7} className="px-4 py-3">
            <div className="text-xs text-[var(--color-text-muted)] space-y-1">
              {policy.description && (
                <p>{policy.description}</p>
              )}
              <div className="flex gap-6 mt-2 font-mono">
                <span><span className="text-[var(--color-text-dim)]">ID:</span> {policy.id}</span>
                <span><span className="text-[var(--color-text-dim)]">Protocol:</span> {policy.protocol.toUpperCase()}</span>
                {policy.source.ports && <span><span className="text-[var(--color-text-dim)]">Src ports:</span> {policy.source.ports}</span>}
                {policy.destination.ports && <span><span className="text-[var(--color-text-dim)]">Dst ports:</span> {policy.destination.ports}</span>}
                <span><span className="text-[var(--color-text-dim)]">Logging:</span> {policy.logging ? 'Yes' : 'No'}</span>
                <span><span className="text-[var(--color-text-dim)]">Enabled:</span> {policy.enabled ? 'Yes' : 'No'}</span>
              </div>
              {policy.source.addresses && policy.source.addresses.length > 0 && (
                <div className="font-mono text-[var(--color-text-dim)]">
                  Src IPs: {policy.source.addresses.join(', ')}
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function ZoneCell({ zoneName, addresses, ports }: { zoneName?: string; addresses?: string[]; ports?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      {zoneName && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)] bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded px-2 py-0.5 font-mono w-fit">
          {zoneName}
        </span>
      )}
      {ports && (
        <span className="text-[10px] text-[var(--color-text-dim)] font-mono">:{ports}</span>
      )}
      {addresses && addresses.slice(0, 2).map((a) => (
        <span key={a} className="text-[10px] text-[var(--color-text-dim)] font-mono">{a}</span>
      ))}
    </div>
  )
}
