export type RuleAction = 'accept' | 'drop' | 'reject'
export type RuleProtocol = 'all' | 'tcp' | 'udp' | 'tcp_udp' | 'icmp' | string

export interface Zone {
  id: string
  name: string
  type?: 'internet' | 'internal' | 'dmz' | 'guest' | 'vpn' | 'iot' | string
  networkIds?: string[]
  color?: string
}

export interface FirewallPolicy {
  id: string
  name: string
  description?: string
  enabled: boolean
  action: RuleAction
  protocol: RuleProtocol
  index: number
  logging: boolean
  source: {
    zoneId?: string
    zoneName?: string
    ipGroups?: string[]
    portGroups?: string[]
    addresses?: string[]
    ports?: string
    matchOpposite?: boolean
  }
  destination: {
    zoneId?: string
    zoneName?: string
    ipGroups?: string[]
    portGroups?: string[]
    addresses?: string[]
    ports?: string
    matchOpposite?: boolean
  }
  schedule?: {
    mode: 'always' | 'scheduled'
    days?: string[]
    timeStart?: string
    timeEnd?: string
  }
  createdAt?: string
  updatedAt?: string
}

export interface Host {
  id: string
  name: string
  type: 'udm' | 'udm-pro' | 'udm-se' | 'unvr' | 'udr' | string
  ipAddress?: string
  macAddress?: string
  firmwareVersion?: string
  model?: string
  isOnline: boolean
  reportedState?: {
    uptime?: number
    cpu?: number
    memory?: number
  }
}

export interface Site {
  id: string
  hostId: string
  name: string
  timezone?: string
  description?: string
}

export interface AppSettings {
  apiKey: string
  baseUrl: string
  selectedHostId: string | null
  selectedSiteId: string | null
  demoMode: boolean
}

export type DeviceType =
  | 'computer'
  | 'laptop'
  | 'server'
  | 'router'
  | 'switch'
  | 'phone'
  | 'camera'
  | 'iot'
  | 'printer'
  | string

export interface NetworkDevice {
  id: string
  name: string
  ipAddress: string
  macAddress?: string
  type: DeviceType
  zoneId: string
  isOnline: boolean
  vendor?: string
}

export interface ZoneEdge {
  srcZoneId: string
  srcZoneName: string
  dstZoneId: string
  dstZoneName: string
  rules: FirewallPolicy[]
  acceptCount: number
  dropCount: number
  rejectCount: number
  dominantAction: RuleAction
}
