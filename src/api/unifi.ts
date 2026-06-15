import type { Host, Site, Zone, FirewallPolicy, NetworkDevice } from '../types/unifi'
import { mockHosts, mockSites, mockZones, mockPolicies, mockDevices } from './mockData'
import { getSettings } from '../store/settings'

async function apiFetch<T>(path: string): Promise<T> {
  const settings = getSettings()
  const base = settings.baseUrl || '/api/unifi'
  const res = await fetch(`${base}${path}`, {
    headers: {
      'X-API-KEY': settings.apiKey,
      'Content-Type': 'application/json',
    },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API ${res.status}: ${text}`)
  }
  return res.json()
}

export async function fetchHosts(): Promise<Host[]> {
  if (getSettings().demoMode) return mockHosts
  const data = await apiFetch<{ data: unknown[] }>('/v1/hosts')
  return (data.data ?? []).map(normalizeHost)
}

export async function fetchSites(hostId?: string): Promise<Site[]> {
  if (getSettings().demoMode) {
    return hostId ? mockSites.filter((s) => s.hostId === hostId) : mockSites
  }
  const path = hostId ? `/v1/hosts/${hostId}/sites` : '/v1/sites'
  const data = await apiFetch<{ data: unknown[] }>(path)
  return (data.data ?? []).map(normalizeSite)
}

export async function fetchZones(hostId: string, siteId: string): Promise<Zone[]> {
  if (getSettings().demoMode) return mockZones
  const data = await apiFetch<{ data: unknown[] }>(
    `/v1/hosts/${hostId}/sites/${siteId}/zones`,
  )
  return (data.data ?? []).map(normalizeZone)
}

export async function fetchFirewallPolicies(
  hostId: string,
  siteId: string,
): Promise<FirewallPolicy[]> {
  if (getSettings().demoMode) return mockPolicies
  const data = await apiFetch<{ data: unknown[] }>(
    `/v1/hosts/${hostId}/sites/${siteId}/firewall-policies`,
  )
  return (data.data ?? []).map(normalizePolicy)
}

export async function fetchDevices(hostId: string, siteId: string): Promise<NetworkDevice[]> {
  if (getSettings().demoMode) return mockDevices
  // UniFi Site Manager API doesn't expose clients directly via a devices endpoint yet;
  // fall back to empty until the endpoint is available
  try {
    const data = await apiFetch<{ data: unknown[] }>(
      `/v1/hosts/${hostId}/sites/${siteId}/clients`,
    )
    return (data.data ?? []).map(normalizeDevice)
  } catch {
    return []
  }
}

// Normalizers map raw API shapes to our typed models
function normalizeHost(raw: unknown): Host {
  const r = raw as Record<string, unknown>
  return {
    id: String(r.id ?? r.hostId ?? ''),
    name: String(r.name ?? r.hostname ?? 'Unknown'),
    type: String(r.type ?? r.productType ?? 'udm'),
    ipAddress: r.ipAddress as string | undefined,
    macAddress: r.macAddress as string | undefined,
    firmwareVersion: r.firmwareVersion as string | undefined,
    model: r.model as string | undefined,
    isOnline: Boolean(r.isOnline ?? r.online ?? false),
    reportedState: r.reportedState as Host['reportedState'],
  }
}

function normalizeSite(raw: unknown): Site {
  const r = raw as Record<string, unknown>
  return {
    id: String(r.id ?? r.siteId ?? ''),
    hostId: String(r.hostId ?? ''),
    name: String(r.name ?? ''),
    timezone: r.timezone as string | undefined,
    description: r.description as string | undefined,
  }
}

function normalizeZone(raw: unknown): Zone {
  const r = raw as Record<string, unknown>
  return {
    id: String(r.id ?? r.zoneId ?? ''),
    name: String(r.name ?? ''),
    type: r.type as Zone['type'],
    networkIds: (r.networkIds as string[]) ?? [],
  }
}

function normalizeDevice(raw: unknown): NetworkDevice {
  const r = raw as Record<string, unknown>
  return {
    id: String(r.id ?? r.clientId ?? r.mac ?? ''),
    name: String(r.name ?? r.hostname ?? r.ip ?? 'Unknown'),
    ipAddress: String(r.ip ?? r.ipAddress ?? ''),
    macAddress: r.mac as string | undefined,
    type: String(r.type ?? 'computer') as NetworkDevice['type'],
    zoneId: String(r.zoneId ?? ''),
    isOnline: Boolean(r.isOnline ?? r.connected ?? false),
    vendor: r.vendor as string | undefined,
  }
}

function normalizePolicy(raw: unknown): FirewallPolicy {
  const r = raw as Record<string, unknown>
  const src = (r.source ?? r.src ?? {}) as Record<string, unknown>
  const dst = (r.destination ?? r.dst ?? {}) as Record<string, unknown>
  return {
    id: String(r.id ?? r.policyId ?? ''),
    name: String(r.name ?? ''),
    description: r.description as string | undefined,
    enabled: Boolean(r.enabled ?? true),
    action: (r.action as FirewallPolicy['action']) ?? 'drop',
    protocol: String(r.protocol ?? 'all'),
    index: Number(r.index ?? r.ruleIndex ?? 0),
    logging: Boolean(r.logging ?? false),
    source: {
      zoneId: src.zoneId as string | undefined,
      zoneName: src.zoneName as string | undefined,
      addresses: src.addresses as string[] | undefined,
      ports: src.ports as string | undefined,
    },
    destination: {
      zoneId: dst.zoneId as string | undefined,
      zoneName: dst.zoneName as string | undefined,
      addresses: dst.addresses as string[] | undefined,
      ports: dst.ports as string | undefined,
    },
  }
}
