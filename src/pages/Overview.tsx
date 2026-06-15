import { Shield, CheckCircle, XCircle, Network, Activity, Server, MinusCircle } from 'lucide-react'
import { StatsCard } from '../components/StatsCard'
import { SkeletonCards } from '../components/SkeletonCard'
import { EmptyState } from '../components/EmptyState'
import { RuleBadge } from '../components/RuleBadge'
import { useFirewallPolicies, useZones } from '../hooks/useUnifi'
import { clsx } from 'clsx'
import type { AppSettings } from '../types/unifi'

interface Props {
  settings: AppSettings
}

export function Overview({ settings }: Props) {
  const { selectedHostId: hostId, selectedSiteId: siteId } = settings
  const { data: policies = [], isLoading: loadingPolicies } = useFirewallPolicies(hostId, siteId)
  const { data: zones = [], isLoading: loadingZones } = useZones(hostId, siteId)

  const acceptCount = policies.filter((p) => p.action === 'accept').length
  const dropCount = policies.filter((p) => p.action === 'drop').length
  const rejectCount = policies.filter((p) => p.action === 'reject').length
  const enabledCount = policies.filter((p) => p.enabled).length

  const isLoading = loadingPolicies || loadingZones
  const hasData = hostId && siteId

  const recentLogging = policies.filter((p) => p.logging).slice(0, 8)

  return (
    <div className="flex flex-col gap-6 p-6 max-w-6xl">
      {/* Stats */}
      {isLoading ? (
        <SkeletonCards rows={4} />
      ) : !hasData ? (
        <EmptyState
          icon={<Server size={48} />}
          title="No host or site selected"
          description="Select a host and site from the header to load firewall data."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatsCard
              label="Total Rules"
              value={policies.length}
              subtext={`${enabledCount} enabled`}
              icon={<Shield size={20} />}
              accent="blue"
            />
            <StatsCard
              label="Accept"
              value={acceptCount}
              subtext={`${Math.round((acceptCount / (policies.length || 1)) * 100)}% of rules`}
              icon={<CheckCircle size={20} />}
              accent="green"
            />
            <StatsCard
              label="Drop"
              value={dropCount}
              subtext={`${Math.round((dropCount / (policies.length || 1)) * 100)}% of rules`}
              icon={<XCircle size={20} />}
              accent="red"
            />
            <StatsCard
              label="Zones"
              value={zones.length}
              subtext="network segments"
              icon={<Network size={20} />}
              accent="default"
            />
          </div>

          {rejectCount > 0 && (
            <StatsCard
              label="Reject"
              value={rejectCount}
              subtext="rules that send RST/ICMP unreachable"
              icon={<MinusCircle size={20} />}
              accent="orange"
            />
          )}

          {/* Zone summary */}
          <section>
            <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
              Network Zones
            </h2>
            <div className="flex flex-wrap gap-2">
              {zones.map((z) => (
                <div
                  key={z.id}
                  className="px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center gap-2"
                >
                  <Activity size={12} className="text-[var(--color-accent)]" />
                  <span className="text-sm text-[var(--color-text)] font-medium">{z.name}</span>
                  {z.type && (
                    <span className="text-[10px] text-[var(--color-text-dim)] font-mono uppercase">{z.type}</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Logging rules */}
          {recentLogging.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
                Logged Rules
              </h2>
              <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
                {recentLogging.map((p, i) => (
                  <div
                    key={p.id}
                    className={clsx(
                      'flex items-center gap-4 px-4 py-3 border-b border-[var(--color-border-subtle)] last:border-0',
                      i % 2 === 0 ? 'bg-[var(--color-bg)]' : 'bg-[var(--color-surface)]',
                    )}
                  >
                    <span className="text-xs font-mono text-[var(--color-text-dim)] w-5">{p.index}</span>
                    <span className="text-sm text-[var(--color-text)] flex-1">{p.name}</span>
                    <span className="text-xs font-mono text-[var(--color-text-dim)]">
                      {p.source.zoneName ?? '?'} → {p.destination.zoneName ?? '?'}
                    </span>
                    <RuleBadge action={p.action} size="sm" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
