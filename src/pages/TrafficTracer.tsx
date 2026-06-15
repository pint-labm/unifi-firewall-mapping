import { useState } from 'react'
import {
  ArrowRight,
  Search,
  CheckCircle2,
  XCircle,
  MinusCircle,
  HelpCircle,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Info,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { clsx } from 'clsx'
import type { AppSettings, NetworkDevice } from '../types/unifi'
import { useFirewallPolicies, useZones, useDevices } from '../hooks/useUnifi'
import { evaluateTraffic, type TrafficQuery, type EvalResult } from '../utils/trafficEval'
import { RuleBadge } from '../components/RuleBadge'
import { EmptyState } from '../components/EmptyState'

interface Props {
  settings: AppSettings
}

const PROTOCOLS = ['all', 'tcp', 'udp', 'tcp_udp', 'icmp'] as const

const CUSTOM_ID = '__custom__'

function DeviceSelect({
  label,
  zoneId,
  devices,
  deviceId,
  customIp,
  onDeviceChange,
  onCustomIpChange,
  onKeyDown,
  accent,
}: {
  label: string
  zoneId: string
  devices: NetworkDevice[]
  deviceId: string
  customIp: string
  onDeviceChange: (id: string) => void
  onCustomIpChange: (ip: string) => void
  onKeyDown: (e: React.KeyboardEvent) => void
  accent: string
}) {
  const zoneDevices = devices.filter((d) => d.zoneId === zoneId)

  return (
    <div className="space-y-2">
      <label className="block text-xs text-[var(--color-text-dim)] mb-1.5">
        {label}
        <span className="ml-1 text-[var(--color-text-dim)] font-normal">(optional)</span>
      </label>
      <select
        value={deviceId}
        onChange={(e) => onDeviceChange(e.target.value)}
        disabled={!zoneId}
        className={clsx(
          'w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] cursor-pointer focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed',
          `focus:border-[${accent}]`,
        )}
      >
        <option value="">Any device</option>
        {zoneDevices.map((d) => (
          <option key={d.id} value={d.id}>
            {d.isOnline ? '● ' : '○ '}{d.name} — {d.ipAddress}
          </option>
        ))}
        {zoneDevices.length > 0 && <option disabled>──────────</option>}
        <option value={CUSTOM_ID}>Custom IP / CIDR…</option>
      </select>

      {deviceId === CUSTOM_ID && (
        <input
          type="text"
          value={customIp}
          onChange={(e) => onCustomIpChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="e.g. 192.168.10.5 or 10.0.0.0/8"
          autoFocus
          className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm font-mono text-[var(--color-text)] placeholder:text-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-accent)]"
        />
      )}

      {deviceId && deviceId !== CUSTOM_ID && (() => {
        const d = devices.find((x) => x.id === deviceId)
        if (!d) return null
        return (
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--color-text-dim)]">
            {d.isOnline
              ? <Wifi size={11} className="text-[var(--color-accept)]" />
              : <WifiOff size={11} className="text-[var(--color-drop)]" />
            }
            <span className="text-[var(--color-text-muted)]">{d.ipAddress}</span>
            {d.vendor && <span>· {d.vendor}</span>}
            {d.type && <span>· {d.type}</span>}
          </div>
        )
      })()}
    </div>
  )
}

export function TrafficTracer({ settings }: Props) {
  const { selectedHostId: hostId, selectedSiteId: siteId } = settings
  const { data: policies = [] } = useFirewallPolicies(hostId, siteId)
  const { data: zones = [] } = useZones(hostId, siteId)
  const { data: devices = [] } = useDevices(hostId, siteId)

  const [srcZoneId, setSrcZoneId] = useState('')
  const [dstZoneId, setDstZoneId] = useState('')
  const [srcDeviceId, setSrcDeviceId] = useState('')
  const [srcCustomIp, setSrcCustomIp] = useState('')
  const [dstDeviceId, setDstDeviceId] = useState('')
  const [dstCustomIp, setDstCustomIp] = useState('')
  const [dstPort, setDstPort] = useState('')
  const [protocol, setProtocol] = useState<string>('all')
  const [result, setResult] = useState<EvalResult | null>(null)
  const [hasTraced, setHasTraced] = useState(false)

  const canTrace = srcZoneId && dstZoneId

  function resolveAddress(deviceId: string, customIp: string, allDevices: NetworkDevice[]): string {
    if (!deviceId || deviceId === '') return ''
    if (deviceId === CUSTOM_ID) return customIp.trim()
    return allDevices.find((d) => d.id === deviceId)?.ipAddress ?? ''
  }

  function handleZoneChange(side: 'src' | 'dst', zoneId: string) {
    if (side === 'src') {
      setSrcZoneId(zoneId)
      setSrcDeviceId('')
      setSrcCustomIp('')
    } else {
      setDstZoneId(zoneId)
      setDstDeviceId('')
      setDstCustomIp('')
    }
    setResult(null)
    setHasTraced(false)
  }

  function handleTrace() {
    if (!canTrace) return
    const srcAddress = resolveAddress(srcDeviceId, srcCustomIp, devices)
    const dstAddress = resolveAddress(dstDeviceId, dstCustomIp, devices)
    const query: TrafficQuery = {
      srcZoneId,
      dstZoneId,
      srcAddress,
      dstAddress,
      dstPort: dstPort.trim(),
      protocol,
    }
    setResult(evaluateTraffic(policies, query))
    setHasTraced(true)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && canTrace) handleTrace()
  }

  const srcZone = zones.find((z) => z.id === srcZoneId)
  const dstZone = zones.find((z) => z.id === dstZoneId)
  const srcAddress = resolveAddress(srcDeviceId, srcCustomIp, devices)
  const dstAddress = resolveAddress(dstDeviceId, dstCustomIp, devices)

  if (!hostId || !siteId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Search size={48} />}
          title="No host or site selected"
          description="Select a host and site from the header to use the traffic tracer."
        />
      </div>
    )
  }

  return (
    <div className="p-6 flex flex-col gap-6 max-w-4xl">
      <div>
        <h2 className="text-base font-semibold text-[var(--color-text)]">Traffic Tracer</h2>
        <p className="text-xs text-[var(--color-text-dim)] mt-0.5">
          Simulate a traffic flow and see which rules apply and whether it would be allowed or blocked
        </p>
      </div>

      {/* Query form */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_1fr] gap-0 divide-x divide-[var(--color-border)]">
          {/* Source */}
          <div className="p-5 space-y-3">
            <div className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[var(--color-accent)]" />
              Source
            </div>
            <div>
              <label className="block text-xs text-[var(--color-text-dim)] mb-1.5">Zone *</label>
              <select
                value={srcZoneId}
                onChange={(e) => handleZoneChange('src', e.target.value)}
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] cursor-pointer focus:outline-none focus:border-[var(--color-accent)]"
              >
                <option value="">Select source zone…</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                    {z.type ? ` (${z.type})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <DeviceSelect
              label="Device"
              zoneId={srcZoneId}
              devices={devices}
              deviceId={srcDeviceId}
              customIp={srcCustomIp}
              onDeviceChange={setSrcDeviceId}
              onCustomIpChange={setSrcCustomIp}
              onKeyDown={handleKeyDown}
              accent="var(--color-accent)"
            />
          </div>

          {/* Arrow + Protocol */}
          <div className="flex items-center justify-center px-4 bg-[var(--color-surface)]">
            <div className="flex flex-col items-center gap-1">
              <ArrowRight size={20} className="text-[var(--color-text-dim)]" />
              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] text-[var(--color-text-dim)] mb-1 text-center">Protocol</label>
                  <select
                    value={protocol}
                    onChange={(e) => setProtocol(e.target.value)}
                    className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-2 py-1.5 text-xs text-[var(--color-text)] cursor-pointer font-mono uppercase focus:outline-none focus:border-[var(--color-accent)]"
                  >
                    {PROTOCOLS.map((p) => (
                      <option key={p} value={p}>
                        {p.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Destination */}
          <div className="p-5 space-y-3">
            <div className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[var(--color-drop)]" />
              Destination
            </div>
            <div>
              <label className="block text-xs text-[var(--color-text-dim)] mb-1.5">Zone *</label>
              <select
                value={dstZoneId}
                onChange={(e) => handleZoneChange('dst', e.target.value)}
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] cursor-pointer focus:outline-none focus:border-[var(--color-accent)]"
              >
                <option value="">Select destination zone…</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                    {z.type ? ` (${z.type})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <DeviceSelect
              label="Device"
              zoneId={dstZoneId}
              devices={devices}
              deviceId={dstDeviceId}
              customIp={dstCustomIp}
              onDeviceChange={setDstDeviceId}
              onCustomIpChange={setDstCustomIp}
              onKeyDown={handleKeyDown}
              accent="var(--color-drop)"
            />
            <div>
              <label className="block text-xs text-[var(--color-text-dim)] mb-1.5">
                Port
                <span className="ml-1 text-[var(--color-text-dim)] font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={dstPort}
                onChange={(e) => setDstPort(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="e.g. 443"
                inputMode="numeric"
                className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm font-mono text-[var(--color-text)] placeholder:text-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>
          </div>
        </div>

        {/* Trace button */}
        <div className="px-5 py-4 border-t border-[var(--color-border)] flex items-center justify-between gap-4">
          <div className="text-xs text-[var(--color-text-dim)] flex items-center gap-1.5">
            <Info size={12} />
            Rules are evaluated in index order — first match wins
          </div>
          <button
            onClick={handleTrace}
            disabled={!canTrace}
            className={clsx(
              'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer',
              canTrace
                ? 'bg-[var(--color-accent)] hover:bg-blue-600 text-white'
                : 'bg-[var(--color-surface-2)] text-[var(--color-text-dim)] cursor-not-allowed',
            )}
          >
            <Search size={15} />
            Trace Traffic
          </button>
        </div>
      </div>

      {/* Results */}
      {hasTraced && result && (
        <TraceResults
          result={result}
          srcZoneName={srcZone?.name ?? srcZoneId}
          dstZoneName={dstZone?.name ?? dstZoneId}
          srcAddress={srcAddress}
          dstAddress={dstAddress}
          dstPort={dstPort}
          protocol={protocol}
        />
      )}
    </div>
  )
}

// ─── Results ──────────────────────────────────────────────────────────────────

const VERDICT_CONFIG = {
  accept: {
    label: 'ALLOWED',
    sublabel: 'Traffic would be permitted',
    icon: CheckCircle2,
    bg: 'bg-[var(--color-accept-bg)]',
    border: 'border-[var(--color-accept-border)]',
    text: 'text-[var(--color-accept)]',
  },
  drop: {
    label: 'BLOCKED',
    sublabel: 'Traffic would be silently dropped',
    icon: XCircle,
    bg: 'bg-[var(--color-drop-bg)]',
    border: 'border-[var(--color-drop-border)]',
    text: 'text-[var(--color-drop)]',
  },
  reject: {
    label: 'REJECTED',
    sublabel: 'Traffic would be refused with RST/ICMP unreachable',
    icon: MinusCircle,
    bg: 'bg-[var(--color-reject-bg)]',
    border: 'border-[var(--color-reject-border)]',
    text: 'text-[var(--color-reject)]',
  },
  'no-match': {
    label: 'NO MATCHING RULE',
    sublabel: 'No rule covers this traffic — outcome depends on default policy',
    icon: HelpCircle,
    bg: 'bg-[var(--color-surface-2)]',
    border: 'border-[var(--color-border)]',
    text: 'text-[var(--color-text-muted)]',
  },
}

function TraceResults({
  result,
  srcZoneName,
  dstZoneName,
  srcAddress,
  dstAddress,
  dstPort,
  protocol,
}: {
  result: EvalResult
  srcZoneName: string
  dstZoneName: string
  srcAddress: string
  dstAddress: string
  dstPort: string
  protocol: string
}) {
  const cfg = VERDICT_CONFIG[result.verdict]
  const Icon = cfg.icon

  return (
    <div className="flex flex-col gap-4">
      {/* Verdict banner */}
      <div className={clsx('rounded-xl border p-5 flex items-center gap-4', cfg.bg, cfg.border)}>
        <Icon size={36} className={cfg.text} strokeWidth={1.5} />
        <div className="flex-1 min-w-0">
          <div className={clsx('text-2xl font-bold font-mono tracking-wide', cfg.text)}>
            {cfg.label}
          </div>
          <div className="text-sm text-[var(--color-text-muted)] mt-0.5">{cfg.sublabel}</div>
          {result.effectiveRule && (
            <div className="text-xs text-[var(--color-text-dim)] mt-2 font-mono">
              Determined by rule #{result.effectiveRule.index}: "{result.effectiveRule.name}"
            </div>
          )}
        </div>
        {/* Flow summary */}
        <div className="shrink-0 flex items-center gap-2 text-xs font-mono text-[var(--color-text-muted)] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2">
          <span className="text-[var(--color-accent)]">{srcZoneName}</span>
          {srcAddress && <span className="text-[var(--color-text-dim)]">({srcAddress})</span>}
          <ArrowRight size={12} className="text-[var(--color-text-dim)]" />
          <span className="text-[var(--color-drop)]">{dstZoneName}</span>
          {dstAddress && <span className="text-[var(--color-text-dim)]">({dstAddress})</span>}
          {dstPort && <span className="text-[var(--color-text-dim)]]">:{dstPort}</span>}
          <span className="uppercase text-[var(--color-text-dim)]">{protocol}</span>
        </div>
      </div>

      {/* Rules list */}
      {result.ruleMatches.length === 0 ? (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center">
          <p className="text-sm text-[var(--color-text-muted)]">
            No firewall rules exist for{' '}
            <span className="font-semibold text-[var(--color-text)]">{srcZoneName}</span> →{' '}
            <span className="font-semibold text-[var(--color-text)]">{dstZoneName}</span>
          </p>
          <p className="text-xs text-[var(--color-text-dim)] mt-1">
            Traffic outcome is determined by default policy
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--color-border)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--color-text)]">
              Rules for {srcZoneName} → {dstZoneName}
            </h3>
            <div className="text-xs text-[var(--color-text-dim)] font-mono">
              {result.ruleMatches.filter((r) => r.fullMatch).length} match
              {result.ruleMatches.filter((r) => r.fullMatch).length !== 1 ? 'es' : ''} ·{' '}
              {result.ruleMatches.length} total rules
            </div>
          </div>
          <div>
            {result.ruleMatches.map((rm, i) => (
              <RuleMatchRow key={rm.policy.id} match={rm} isLast={i === result.ruleMatches.length - 1} />
            ))}
          </div>
        </div>
      )}

      {result.verdict === 'no-match' && result.ruleMatches.length > 0 && (
        <div className="flex items-start gap-2 text-xs text-[var(--color-text-dim)] bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-lg px-3 py-2.5">
          <AlertTriangle size={14} className="text-[var(--color-reject)] shrink-0 mt-0.5" />
          <span>
            Rules exist for this zone pair but none fully matched the specified criteria.
            The traffic outcome depends on whether there are catch-all rules below, or the zone's default policy.
          </span>
        </div>
      )}
    </div>
  )
}

function RuleMatchRow({ match, isLast }: { match: ReturnType<typeof evaluateTraffic>['ruleMatches'][number]; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const { policy, fullMatch, mismatches, isEffective } = match

  return (
    <div
      className={clsx(
        'border-b transition-colors',
        isLast && 'border-b-0',
        isEffective
          ? 'border-[var(--color-accent-border)] bg-[var(--color-accent-bg)]'
          : fullMatch
            ? 'border-[var(--color-border-subtle)] bg-[var(--color-surface)]'
            : 'border-[var(--color-border-subtle)] bg-[var(--color-bg)] opacity-50',
      )}
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center gap-3 px-4 py-3 cursor-pointer text-left"
      >
        {/* Status dot */}
        <div className="shrink-0 w-5 flex justify-center">
          {isEffective ? (
            <div className="w-3 h-3 rounded-full bg-[var(--color-accent)] ring-2 ring-[var(--color-accent)] ring-offset-2 ring-offset-[var(--color-bg)]" />
          ) : fullMatch ? (
            <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-accept)] opacity-60" />
          ) : (
            <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-border)]" />
          )}
        </div>

        {/* Index */}
        <span className="font-mono text-xs text-[var(--color-text-dim)] w-6 shrink-0">
          #{policy.index}
        </span>

        {/* Name */}
        <span className={clsx('flex-1 text-sm', fullMatch ? 'text-[var(--color-text)] font-medium' : 'text-[var(--color-text-muted)]')}>
          {policy.name}
        </span>

        {/* Effective label */}
        {isEffective && (
          <span className="text-[10px] font-semibold font-mono bg-[var(--color-accent)] text-white rounded px-2 py-0.5 uppercase tracking-wider shrink-0">
            EFFECTIVE
          </span>
        )}

        {/* Match state */}
        {!policy.enabled ? (
          <span className="text-[10px] text-[var(--color-text-dim)] font-mono shrink-0">disabled</span>
        ) : !fullMatch ? (
          <span className="text-[10px] text-[var(--color-text-dim)] font-mono shrink-0">no match</span>
        ) : null}

        <RuleBadge action={policy.action} size="sm" />

        {expanded ? (
          <ChevronDown size={14} className="text-[var(--color-text-dim)] shrink-0" />
        ) : (
          <ChevronRight size={14} className="text-[var(--color-text-dim)] shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-12 pb-3 space-y-2">
          {/* Mismatch reasons */}
          {mismatches.length > 0 && (
            <div className="space-y-1">
              {mismatches.map((m, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-[var(--color-text-dim)]">
                  <XCircle size={11} className="text-[var(--color-drop)] shrink-0" />
                  {m}
                </div>
              ))}
            </div>
          )}

          {/* Rule details */}
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono text-[var(--color-text-dim)]">
            <span><span className="text-[var(--color-text-dim)]">ID:</span> <span className="text-[var(--color-text-muted)]">{policy.id}</span></span>
            <span><span className="text-[var(--color-text-dim)]">Proto:</span> <span className="text-[var(--color-text-muted)] uppercase">{policy.protocol}</span></span>
            {policy.source.addresses?.length ? (
              <span><span className="text-[var(--color-text-dim)]">Src IPs:</span> <span className="text-[var(--color-text-muted)]">{policy.source.addresses.join(', ')}</span></span>
            ) : null}
            {policy.destination.ports ? (
              <span><span className="text-[var(--color-text-dim)]">Dst ports:</span> <span className="text-[var(--color-text-muted)]">{policy.destination.ports}</span></span>
            ) : null}
            <span><span className="text-[var(--color-text-dim)]">Log:</span> <span className="text-[var(--color-text-muted)]">{policy.logging ? 'yes' : 'no'}</span></span>
          </div>

          {policy.description && (
            <p className="text-xs text-[var(--color-text-dim)] italic">{policy.description}</p>
          )}

          {fullMatch && !isEffective && (
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--color-text-dim)] pt-1">
              <Info size={10} />
              This rule matches but is superseded by a higher-priority rule above it
            </div>
          )}
        </div>
      )}
    </div>
  )
}
