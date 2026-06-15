import { Shield } from 'lucide-react'
import { FirewallTable } from '../components/FirewallTable'
import { SkeletonTable } from '../components/SkeletonCard'
import { EmptyState } from '../components/EmptyState'
import { useFirewallPolicies } from '../hooks/useUnifi'
import type { AppSettings } from '../types/unifi'

interface Props {
  settings: AppSettings
}

export function FirewallRules({ settings }: Props) {
  const { selectedHostId: hostId, selectedSiteId: siteId } = settings
  const { data: policies = [], isLoading, error } = useFirewallPolicies(hostId, siteId)

  if (!hostId || !siteId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Shield size={48} />}
          title="No host or site selected"
          description="Select a host and site from the header to load firewall policies."
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-[var(--color-drop-border)] bg-[var(--color-drop-bg)] px-4 py-3 text-sm text-[var(--color-drop)]">
          Failed to load firewall policies: {(error as Error).message}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-[var(--color-text)]">Firewall Policies</h2>
          <p className="text-xs text-[var(--color-text-dim)] mt-0.5">
            Zone-based firewall rules ordered by index
          </p>
        </div>
      </div>
      {isLoading ? (
        <SkeletonTable rows={8} />
      ) : policies.length === 0 ? (
        <EmptyState
          icon={<Shield size={48} />}
          title="No firewall policies"
          description="No firewall policies found for this site."
        />
      ) : (
        <FirewallTable policies={policies} />
      )}
    </div>
  )
}
