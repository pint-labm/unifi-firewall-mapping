import { useMemo, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type NodeTypes,
  type EdgeTypes,
  type Node,
  type Edge,
  Handle,
  Position,
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Zone, ZoneEdge, FirewallPolicy } from '../types/unifi'
import { RuleBadge } from './RuleBadge'

const ZONE_TYPE_COLORS: Record<string, string> = {
  internet: '#1d4ed8',
  internal: '#166534',
  dmz: '#7c2d12',
  guest: '#713f12',
  vpn: '#581c87',
  iot: '#134e4a',
}

// Arrange zones in a circle
function circularLayout(zones: Zone[], radius = 220): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {}
  zones.forEach((z, i) => {
    const angle = (2 * Math.PI * i) / zones.length - Math.PI / 2
    positions[z.id] = {
      x: 300 + radius * Math.cos(angle) - 60,
      y: 280 + radius * Math.sin(angle) - 30,
    }
  })
  return positions
}

function ZoneNode({ data }: { data: { zone: Zone } }) {
  const { zone } = data
  const color = ZONE_TYPE_COLORS[zone.type ?? ''] ?? '#334155'
  return (
    <div
      style={{ borderColor: color, backgroundColor: `${color}22` }}
      className="rounded-xl border-2 px-5 py-3 min-w-28 text-center cursor-default select-none"
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
      <div
        className="text-xs font-mono font-semibold uppercase tracking-widest mb-0.5"
        style={{ color: `${color}dd` }}
      >
        {zone.type ?? 'zone'}
      </div>
      <div className="text-[var(--color-text)] font-bold text-sm">{zone.name}</div>
    </div>
  )
}

const ACTION_COLORS = {
  accept: '#22c55e',
  drop: '#ef4444',
  reject: '#f97316',
}

function RuleEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps & { data?: { edge: ZoneEdge; onSelect: (e: ZoneEdge) => void } }) {
  const zoneEdge = data?.edge
  const [edgePath, labelX, labelY] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })
  if (!zoneEdge) return null
  const color = ACTION_COLORS[zoneEdge.dominantAction]

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{ stroke: color, strokeWidth: 2, opacity: 0.8 }}
      />
      <EdgeLabelRenderer>
        <button
          onClick={() => data?.onSelect(zoneEdge)}
          className="absolute nodrag nopan text-[10px] font-mono rounded-full px-2 py-0.5 flex gap-1 items-center cursor-pointer border transition-colors"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            background: '#0f172a',
            borderColor: color,
            color,
            pointerEvents: 'all',
          }}
        >
          <span>{zoneEdge.rules.length}</span>
          <span>rules</span>
        </button>
      </EdgeLabelRenderer>
    </>
  )
}

const nodeTypes: NodeTypes = { zoneNode: ZoneNode as never }
const edgeTypes: EdgeTypes = { ruleEdge: RuleEdge as never }

interface Props {
  zones: Zone[]
  zoneEdges: ZoneEdge[]
}

export function ZoneGraph({ zones, zoneEdges }: Props) {
  const [selectedEdge, setSelectedEdge] = useState<ZoneEdge | null>(null)

  const positions = useMemo(() => circularLayout(zones), [zones])

  const nodes: Node[] = useMemo(
    () =>
      zones.map((z) => ({
        id: z.id,
        type: 'zoneNode',
        position: positions[z.id] ?? { x: 0, y: 0 },
        data: { zone: z },
        draggable: true,
      })),
    [zones, positions],
  )

  const edges: Edge[] = useMemo(
    () =>
      zoneEdges.map((ze) => ({
        id: `${ze.srcZoneId}→${ze.dstZoneId}`,
        source: ze.srcZoneId,
        target: ze.dstZoneId,
        type: 'ruleEdge',
        markerEnd: { type: MarkerType.ArrowClosed, color: ACTION_COLORS[ze.dominantAction] },
        data: { edge: ze, onSelect: setSelectedEdge },
        animated: ze.dominantAction === 'accept',
      })),
    [zoneEdges],
  )

  return (
    <div className="flex gap-4 h-full">
      <div className="flex-1 rounded-xl border border-[var(--color-border)] overflow-hidden" style={{ minHeight: 520 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#1e293b" gap={24} size={1} />
          <Controls />
          <MiniMap
            nodeColor={(n) => {
              const zone = zones.find((z) => z.id === n.id)
              return ZONE_TYPE_COLORS[zone?.type ?? ''] ?? '#334155'
            }}
            maskColor="rgba(2,6,23,0.8)"
          />
        </ReactFlow>
      </div>

      {/* Side panel */}
      <div className="w-72 shrink-0 flex flex-col gap-3">
        {selectedEdge ? (
          <EdgeDetailPanel edge={selectedEdge} onClose={() => setSelectedEdge(null)} />
        ) : (
          <div className="rounded-xl border border-[var(--color-border)] p-4 bg-[var(--color-surface)]">
            <h3 className="text-sm font-semibold text-[var(--color-text-muted)] mb-3">Zone Legend</h3>
            <div className="space-y-2">
              {Object.entries(ZONE_TYPE_COLORS).map(([type, color]) => (
                <div key={type} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
                  <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide">{type}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--color-border)] space-y-2">
              <h4 className="text-xs text-[var(--color-text-dim)] uppercase tracking-wider">Edge types</h4>
              {(['accept', 'drop', 'reject'] as const).map((a) => (
                <div key={a} className="flex items-center gap-2">
                  <div className="w-8 h-0.5" style={{ backgroundColor: ACTION_COLORS[a] }} />
                  <RuleBadge action={a} size="sm" />
                </div>
              ))}
            </div>
            <p className="text-[10px] text-[var(--color-text-dim)] mt-4">Click an edge label to inspect rules</p>
          </div>
        )}
      </div>
    </div>
  )
}

function EdgeDetailPanel({ edge, onClose }: { edge: ZoneEdge; onClose: () => void }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
        <div className="text-sm font-semibold text-[var(--color-text)]">
          {edge.srcZoneName} → {edge.dstZoneName}
        </div>
        <button
          onClick={onClose}
          className="text-[var(--color-text-dim)] hover:text-[var(--color-text)] text-lg leading-none cursor-pointer"
        >
          ×
        </button>
      </div>
      <div className="px-4 py-2 border-b border-[var(--color-border-subtle)] flex gap-3 text-xs font-mono">
        {edge.acceptCount > 0 && <span className="text-[var(--color-accept)]">✓ {edge.acceptCount} accept</span>}
        {edge.dropCount > 0 && <span className="text-[var(--color-drop)]">✕ {edge.dropCount} drop</span>}
        {edge.rejectCount > 0 && <span className="text-[var(--color-reject)]">⊘ {edge.rejectCount} reject</span>}
      </div>
      <div className="overflow-y-auto flex-1" style={{ maxHeight: 420 }}>
        {edge.rules.map((r) => <RuleItem key={r.id} rule={r} />)}
      </div>
    </div>
  )
}

function RuleItem({ rule }: { rule: FirewallPolicy }) {
  return (
    <div className={`px-4 py-3 border-b border-[var(--color-border-subtle)] ${!rule.enabled ? 'opacity-40' : ''}`}>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-xs font-medium text-[var(--color-text)] truncate">{rule.name}</span>
        <RuleBadge action={rule.action} size="sm" />
      </div>
      <div className="flex gap-3 text-[10px] font-mono text-[var(--color-text-dim)]">
        <span>#{rule.index}</span>
        <span className="uppercase">{rule.protocol}</span>
        {rule.destination.ports && <span>:{rule.destination.ports}</span>}
        {!rule.enabled && <span className="text-[var(--color-text-dim)]">disabled</span>}
      </div>
      {rule.description && (
        <p className="text-[10px] text-[var(--color-text-dim)] mt-1 leading-tight">{rule.description}</p>
      )}
    </div>
  )
}
