import { useQuery } from '@tanstack/react-query'
import { fetchHosts, fetchSites, fetchZones, fetchFirewallPolicies, fetchDevices } from '../api/unifi'
import { getSettings } from '../store/settings'
import type { ZoneEdge, FirewallPolicy } from '../types/unifi'

export function useHosts() {
  return useQuery({
    queryKey: ['hosts'],
    queryFn: fetchHosts,
    staleTime: 30_000,
  })
}

export function useSites(hostId: string | null) {
  return useQuery({
    queryKey: ['sites', hostId],
    queryFn: () => fetchSites(hostId ?? undefined),
    enabled: !!hostId,
    staleTime: 30_000,
  })
}

export function useZones(hostId: string | null, siteId: string | null) {
  return useQuery({
    queryKey: ['zones', hostId, siteId],
    queryFn: () => fetchZones(hostId!, siteId!),
    enabled: !!(hostId && siteId),
    staleTime: 60_000,
  })
}

export function useFirewallPolicies(hostId: string | null, siteId: string | null) {
  return useQuery({
    queryKey: ['firewall-policies', hostId, siteId],
    queryFn: () => fetchFirewallPolicies(hostId!, siteId!),
    enabled: !!(hostId && siteId),
    staleTime: 30_000,
    refetchInterval: 60_000,
  })
}

export function useDevices(hostId: string | null, siteId: string | null) {
  return useQuery({
    queryKey: ['devices', hostId, siteId],
    queryFn: () => fetchDevices(hostId!, siteId!),
    enabled: !!(hostId && siteId),
    staleTime: 60_000,
  })
}

export function useSettings() {
  return getSettings()
}

export function deriveZoneEdges(policies: FirewallPolicy[]): ZoneEdge[] {
  const edgeMap = new Map<string, ZoneEdge>()

  for (const p of policies) {
    const srcId = p.source.zoneId
    const dstId = p.destination.zoneId
    if (!srcId || !dstId) continue

    const key = `${srcId}→${dstId}`
    if (!edgeMap.has(key)) {
      edgeMap.set(key, {
        srcZoneId: srcId,
        srcZoneName: p.source.zoneName ?? srcId,
        dstZoneId: dstId,
        dstZoneName: p.destination.zoneName ?? dstId,
        rules: [],
        acceptCount: 0,
        dropCount: 0,
        rejectCount: 0,
        dominantAction: 'drop',
      })
    }
    const edge = edgeMap.get(key)!
    edge.rules.push(p)
    if (p.action === 'accept') edge.acceptCount++
    else if (p.action === 'drop') edge.dropCount++
    else if (p.action === 'reject') edge.rejectCount++
  }

  for (const edge of edgeMap.values()) {
    const max = Math.max(edge.acceptCount, edge.dropCount, edge.rejectCount)
    if (max === edge.acceptCount) edge.dominantAction = 'accept'
    else if (max === edge.rejectCount) edge.dominantAction = 'reject'
    else edge.dominantAction = 'drop'
  }

  return Array.from(edgeMap.values())
}
