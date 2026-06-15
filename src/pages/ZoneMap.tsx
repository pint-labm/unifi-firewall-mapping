import { Network } from 'lucide-react'
import { ZoneGraph } from '../components/ZoneGraph'
import { EmptyState } from '../components/EmptyState'
import { useFirewallPolicies, useZones, deriveZoneEdges } from '../hooks/useUnifi'
import type { AppSettings } from '../types/unifi'

interface Props {
  settings: AppSettings
}

export function ZoneMap({ settings }: Props) {
  const { selectedHostId: hostId, selectedSiteId: siteId } = settings
  const { data: policies = [], isLoading: loadingPolicies } = useFirewallPolicies(hostId, siteId)
  const { data: zones = [], isLoading: loadingZones } = useZones(hostId, siteId)

  const zoneEdges = deriveZoneEdges(policies)

  if (!hostId || !siteId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Network size={48} />}
          title="No host or site selected"
          description="Select a host and site from the header to load zone topology."
        />
      </div>
    )
  }

  const isLoading = loadingPolicies || loadingZones

  return (
    <div className="p-6 flex flex-col gap-4" style={{ height: 'calc(100vh - 65px)' }}>
      <div>
        <h2 className="text-base font-semibold text-[var(--color-text)]">Zone Topology</h2>
        <p className="text-xs text-[var(--color-text-dim)] mt-0.5">
          Visual map of firewall zones and the rules between them · {zones.length} zones · {zoneEdges.length} connections · {policies.length} rules
        </p>
      </div>
      {isLoading ? (
        <div className="flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center">
          <div className="text-[var(--color-text-dim)] text-sm animate-pulse">Loading zone data…</div>
        </div>
      ) : zones.length === 0 ? (
        <EmptyState
          icon={<Network size={48} />}
          title="No zones found"
          description="No network zones were found for this site."
        />
      ) : (
        <div className="flex-1">
          <ZoneGraph zones={zones} zoneEdges={zoneEdges} />
        </div>
      )}
    </div>
  )
}
