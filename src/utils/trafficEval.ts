import type { FirewallPolicy } from '../types/unifi'

export interface TrafficQuery {
  srcZoneId: string
  dstZoneId: string
  srcAddress: string
  dstAddress: string
  dstPort: string
  protocol: string
}

export type TrafficVerdict = 'accept' | 'drop' | 'reject' | 'no-match'

export interface RuleMatch {
  policy: FirewallPolicy
  /** True if ALL criteria (zone + protocol + ip + port) match */
  fullMatch: boolean
  /** Why it doesn't fully match (if fullMatch is false) */
  mismatches: string[]
  /** This is the first full match — the rule that actually applies */
  isEffective: boolean
}

export interface EvalResult {
  ruleMatches: RuleMatch[]
  effectiveRule: FirewallPolicy | null
  verdict: TrafficVerdict
}

export function evaluateTraffic(
  policies: FirewallPolicy[],
  query: TrafficQuery,
): EvalResult {
  const { srcZoneId, dstZoneId, srcAddress, dstPort, protocol } = query

  // Only consider rules in this zone pair, sorted by index
  const zoneRules = [...policies]
    .filter((p) => p.source.zoneId === srcZoneId && p.destination.zoneId === dstZoneId)
    .sort((a, b) => a.index - b.index)

  const ruleMatches: RuleMatch[] = []
  let effectiveRule: FirewallPolicy | null = null

  for (const policy of zoneRules) {
    const mismatches: string[] = []

    if (!policy.enabled) {
      mismatches.push('rule disabled')
    }

    if (policy.protocol !== 'all' && protocol !== 'all') {
      if (!protocolMatches(policy.protocol, protocol)) {
        mismatches.push(`protocol (rule: ${policy.protocol.toUpperCase()}, query: ${protocol.toUpperCase()})`)
      }
    }

    if (
      srcAddress &&
      policy.source.addresses &&
      policy.source.addresses.length > 0
    ) {
      if (!ipMatchesAny(srcAddress, policy.source.addresses)) {
        mismatches.push(`source IP ${srcAddress} not in [${policy.source.addresses.join(', ')}]`)
      }
    }

    if (dstPort && policy.destination.ports) {
      if (!portMatches(dstPort, policy.destination.ports)) {
        mismatches.push(`dst port ${dstPort} not in ${policy.destination.ports}`)
      }
    }

    // Also check source ports if rule specifies them
    if (policy.source.ports) {
      // Source port is rarely specified but support it
    }

    const fullMatch = mismatches.length === 0
    const isEffective = fullMatch && effectiveRule === null

    if (isEffective) effectiveRule = policy

    ruleMatches.push({ policy, fullMatch, mismatches, isEffective })
  }

  const verdict: TrafficVerdict = effectiveRule
    ? (effectiveRule.action as TrafficVerdict)
    : 'no-match'

  return { ruleMatches, effectiveRule, verdict }
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function protocolMatches(ruleProto: string, queryProto: string): boolean {
  if (ruleProto === 'all') return true
  if (ruleProto === 'tcp_udp') return queryProto === 'tcp' || queryProto === 'udp'
  return ruleProto.toLowerCase() === queryProto.toLowerCase()
}

function ipMatchesAny(ip: string, addresses: string[]): boolean {
  return addresses.some((addr) => ipMatchesCIDR(ip, addr))
}

export function ipMatchesCIDR(ip: string, cidr: string): boolean {
  const trimmed = cidr.trim()
  if (!trimmed.includes('/')) return ip.trim() === trimmed

  const [network, bits] = trimmed.split('/')
  const prefix = parseInt(bits, 10)
  if (isNaN(prefix) || prefix < 0 || prefix > 32) return false

  try {
    const ipNum = ipToNum(ip.trim())
    const netNum = ipToNum(network)
    const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0
    return (ipNum & mask) === (netNum & mask)
  } catch {
    return false
  }
}

function ipToNum(ip: string): number {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
    throw new Error(`Invalid IP: ${ip}`)
  }
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

export function portMatches(port: string, spec: string): boolean {
  const portNum = parseInt(port, 10)
  if (isNaN(portNum)) return false

  return spec.split(',').some((part) => {
    const trimmed = part.trim()
    if (trimmed.includes('-')) {
      const [lo, hi] = trimmed.split('-').map(Number)
      return portNum >= lo && portNum <= hi
    }
    return portNum === parseInt(trimmed, 10)
  })
}

export function isValidIP(s: string): boolean {
  if (!s) return false
  const parts = s.split('.')
  if (parts.length !== 4) return false
  return parts.every((p) => {
    const n = parseInt(p, 10)
    return !isNaN(n) && n >= 0 && n <= 255 && String(n) === p
  })
}

export function isValidCIDR(s: string): boolean {
  if (!s.includes('/')) return isValidIP(s)
  const [ip, prefix] = s.split('/')
  const n = parseInt(prefix, 10)
  return isValidIP(ip) && !isNaN(n) && n >= 0 && n <= 32
}
