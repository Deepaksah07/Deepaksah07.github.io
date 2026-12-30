import { useEffect, useMemo, useRef, useState } from 'react'
import raw from '../data/diagrams.json'

type Node = [x: number, y: number, w: number, h: number, kind: string, name: string, depth: number]
type Edge = [from: number, to: number, kind: string, points: [number, number][], name?: string]
type DiagramData = { name: string; nodes: Node[]; edges: Edge[] }
export type DiagramId = keyof typeof raw
export const diagrams = raw as unknown as Record<DiagramId, DiagramData>

const hue: Record<string, string> = {
  Driver: 'var(--color-c4)', Goal: 'var(--color-c4)', Requirement: 'var(--color-c4)',
  Capability: 'var(--color-c2)', ValueStream: 'var(--color-c2)', BusinessProcess: 'var(--color-c2)', BusinessRole: 'var(--color-c4)',
  BusinessObject: 'var(--color-c3)', ApplicationComponent: 'var(--color-c1)',
  task: 'var(--color-c1)', exclusiveGateway: 'var(--color-c2)', startEvent: 'var(--color-c3)', intermediateCatchEvent: 'var(--color-c4)', endEvent: 'var(--color-c2)',
}
const kindName: Record<string, string> = {
  ValueStream: 'Value stream', BusinessProcess: 'Business process', BusinessRole: 'Role', BusinessObject: 'Business object',
  ApplicationComponent: 'Application', participant: 'Participant', task: 'Task', exclusiveGateway: 'Decision', startEvent: 'Start',
  intermediateCatchEvent: 'Waits for a message', endEvent: 'End',
}
const dashed = new Set(['Realization', 'Influence', 'Access', 'Flow', 'messageFlow'])
const plain = new Set(['Assignment', 'Association', 'Composition'])
const isEvent = (kind: string) => kind.endsWith('Event')

/** Largest type size that lets a name wrap inside its box. Letters are about 0.57 of the type size wide. */
function fit(name: string, w: number, h: number) {
  for (let size = 18; size > 9; size -= 0.5) {
    const room = (w - 20) / (size * 0.57)
    let lines = 1
    let used = 0
    for (const word of name.split(' ')) {
      if (used && used + 1 + word.length > room) {
        lines++
        used = word.length
      } else used += (used ? 1 : 0) + word.length
      if (word.length > room) lines = 99
    }
    if (lines * size * 1.2 <= h - 12) return size
  }
  return 9
}

/** Where a straight connection leaves a box. */
function border([x, y, w, h]: Node, towards: [number, number]): [number, number] {
  const cx = x + w / 2
  const cy = y + h / 2
  const dx = towards[0] - cx
  const dy = towards[1] - cy
  const k = Math.min(w / 2 / Math.abs(dx || 1e-6), h / 2 / Math.abs(dy || 1e-6))
  return [cx + dx * Math.min(1, k), cy + dy * Math.min(1, k)]
}

function route(nodes: Node[], [from, to, kind, points]: Edge): [number, number][] {
  if (kind.endsWith('Flow') && points.length > 1 && kind !== 'Flow') return points
  const a = nodes[from]
  const b = nodes[to]
  const mid = (n: Node): [number, number] => [n[0] + n[2] / 2, n[1] + n[3] / 2]
  return [border(a, points[0] ?? mid(b)), ...points, border(b, points.at(-1) ?? mid(a))]
}

type SvgProps = { id: DiagramId; active?: number | null; onActive?: (i: number | null) => void; onPick?: (i: number) => void; className?: string; width?: number }

export function DiagramSvg({ id, active = null, onActive, onPick, className, width }: SvgProps) {
  const { nodes, edges, name } = diagrams[id]
  const size = useMemo(() => [Math.max(...nodes.map((n) => n[0] + n[2])), Math.max(...nodes.map((n) => n[1] + n[3]))], [nodes])
  const near = new Set<number>()
  if (active !== null) for (const [a, b] of edges) if (a === active || b === active) near.add(a).add(b)
  const lit = (i: number) => active === null || i === active || near.has(i) || nodes[i][4] === 'participant'
  const pad = 14
  return (
    <svg viewBox={`${-pad} ${-pad} ${size[0] + pad * 2} ${size[1] + pad * 2}`} width={width} className={className} role="img" aria-label={`Diagram: ${name}`}>
      <defs>
        <marker id={`tip-${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="#b3c3da" />
        </marker>
      </defs>
      {nodes.map(([x, y, w, h, kind, label], i) =>
        kind === 'participant' ? (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} rx={10} fill="rgb(196 214 240 / .04)" stroke="rgb(196 214 240 / .24)" />
            <path d={`M${x + 34} ${y}V${y + h}`} stroke="rgb(196 214 240 / .24)" />
            <text transform={`translate(${x + 23} ${y + h / 2}) rotate(-90)`} textAnchor="middle" className="fill-body text-[15px]">{label}</text>
          </g>
        ) : null,
      )}
      {edges.map((edge, i) => {
        const on = active !== null && (edge[0] === active || edge[1] === active)
        const points = route(nodes, edge)
        const d = points.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join('')
        return (
          <g key={i} style={{ transition: 'opacity .25s' }} opacity={active === null || on ? 1 : 0.12}>
            <path d={d} fill="none" stroke={on ? 'var(--color-ember)' : '#9aabc4'} strokeWidth={on ? 2.6 : 1.5} strokeLinejoin="round" strokeDasharray={dashed.has(edge[2]) ? '6 5' : undefined} markerEnd={plain.has(edge[2]) ? undefined : `url(#tip-${id})`} />
            {on && <path d={d} fill="none" stroke="#fff3e2" strokeWidth={3.4} strokeLinecap="round" strokeDasharray="1 34" className="flow" />}
          </g>
        )
      })}
      {nodes.map(([x, y, w, h, kind, label], i) => {
        if (kind === 'participant') return null
        const color = hue[kind] ?? 'var(--color-none)'
        const events = onActive && {
          onPointerEnter: (e: React.PointerEvent) => e.pointerType === 'mouse' && onActive(i),
          onPointerLeave: (e: React.PointerEvent) => e.pointerType === 'mouse' && onActive(null),
          onClick: () => onPick?.(i),
        }
        const shape = isEvent(kind) ? (
          <>
            <circle cx={x + w / 2} cy={y + h / 2} r={w / 2} fill="var(--color-panel)" stroke={color} strokeWidth={kind === 'endEvent' ? 5 : 2.4} />
            {kind === 'intermediateCatchEvent' && <circle cx={x + w / 2} cy={y + h / 2} r={w / 2 - 5} fill="none" stroke={color} strokeWidth={1.6} />}
          </>
        ) : kind === 'exclusiveGateway' ? (
          <>
            <path d={`M${x + w / 2} ${y}L${x + w} ${y + h / 2}L${x + w / 2} ${y + h}L${x} ${y + h / 2}Z`} fill="var(--color-panel)" stroke={color} strokeWidth={2.4} strokeLinejoin="round" />
            <path d={`M${x + w / 2 - 7} ${y + h / 2 - 7}l14 14m0-14l-14 14`} stroke={color} strokeWidth={3} strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x={x} y={y} width={w} height={h} rx={kind === 'BusinessObject' || kind === 'Requirement' ? 4 : 12} fill="var(--color-panel)" stroke={color} strokeWidth={1.6} />
            <rect x={x} y={y} width={w} height={h} rx={kind === 'BusinessObject' || kind === 'Requirement' ? 4 : 12} fill={color} opacity={i === active ? 0.42 : 0.15} />
          </>
        )
        // Names of events go below the shape and names of decisions above it, so neighbours do not collide.
        const above = kind === 'exclusiveGateway'
        const outside = isEvent(kind) || above
        return (
          <g key={i} {...events} opacity={lit(i) ? 1 : 0.22} style={{ transition: 'opacity .25s', cursor: onPick ? 'pointer' : undefined }}>
            {shape}
            <foreignObject x={outside ? x + w / 2 - 74 : x} y={above ? y - 65 : outside ? y + h + 3 : y} width={outside ? 148 : w} height={outside ? 62 : h}>
              <div
                className={`flex h-full justify-center px-2 text-center leading-[1.18] text-ink ${above ? 'clear-line items-end' : outside ? 'clear-line items-start' : 'items-center'}`}
                style={{ fontSize: outside ? 11.5 : fit(label, w, h) }}
              >
                {label}
              </div>
            </foreignObject>
          </g>
        )
      })}
    </svg>
  )
}

/** Scrollable, zoomable diagram. Pick any part to see what it is connected to. */
export function DiagramViewer({ id }: { id: DiagramId }) {
  const { nodes, edges } = diagrams[id]
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)
  const full = Math.max(...nodes.map((n) => n[0] + n[2])) + 28
  const [zoom, setZoom] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [pinned, setPinned] = useState<number | null>(null)
  const active = hover ?? pinned

  // Start with the whole diagram on a large screen, and at a readable size on a phone.
  useEffect(() => {
    setPinned(null)
    setHover(null)
    const el = box.current
    if (!el) return
    setZoom(Math.max(el.clientWidth / full, 0.52))
    el.scrollTo(0, 0)
  }, [id, full])

  const change = (factor: number) => {
    const el = box.current
    if (!el) return
    const next = Math.min(1.8, Math.max(Math.min(el.clientWidth / full, 0.5), zoom * factor))
    const cx = (el.scrollLeft + el.clientWidth / 2) / zoom
    const cy = (el.scrollTop + el.clientHeight / 2) / zoom
    setZoom(next)
    requestAnimationFrame(() => el.scrollTo(cx * next - el.clientWidth / 2, cy * next - el.clientHeight / 2))
  }

  const names = (list: number[]) => list.map((i) => nodes[i][5]).filter(Boolean).join(', ')
  const into = active === null ? [] : edges.filter((e) => e[1] === active).map((e) => e[0])
  const out = active === null ? [] : edges.filter((e) => e[0] === active).map((e) => e[1])

  return (
    <div>
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label={`${diagrams[id].name}, scrollable diagram`}
        className="no-bar max-h-[70svh] cursor-grab overflow-auto rounded-2xl bg-night/70 select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse') drag.current = { x: e.clientX, y: e.clientY, left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop, moved: false }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) d.moved = true
          e.currentTarget.scrollTo(d.left - (e.clientX - d.x), d.top - (e.clientY - d.y))
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null))}
        onPointerLeave={() => (drag.current = null)}
      >
        <DiagramSvg id={id} width={full * (zoom || 0.6)} active={active} onActive={setHover} onPick={(i) => !drag.current?.moved && setPinned(pinned === i ? null : i)} />
      </div>
      <div className="mt-4 flex items-start justify-between gap-6">
        <p aria-live="polite" className="min-h-[4.8rem] text-[0.94rem] sm:min-h-[3.2rem]">
          {active === null ? (
            'Pick any part of the diagram to see what it is connected to. Drag to move around.'
          ) : (
            <>
              <strong className="font-semibold text-ink">{nodes[active][5]}</strong> ({(kindName[nodes[active][4]] ?? nodes[active][4]).toLowerCase()}).
              {into.length > 0 && ` From: ${names(into)}.`}
              {out.length > 0 && ` To: ${names(out)}.`}
            </>
          )}
        </p>
        <div className="flex shrink-0 gap-1.5">
          <button type="button" onClick={() => change(1 / 1.35)} aria-label="Zoom out" className="btn btn-line size-10 min-h-0! px-0! text-xl">−</button>
          <button type="button" onClick={() => change(1.35)} aria-label="Zoom in" className="btn btn-line size-10 min-h-0! px-0! text-xl">+</button>
        </div>
      </div>
    </div>
  )
}
