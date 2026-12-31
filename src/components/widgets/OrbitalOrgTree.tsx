import { Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DEPARTMENTS, getInitials, useHarchiq } from '../../data/harchiqStore'

interface OrbitNode {
  id: string
  name: string
  subtitle: string
  level: 'HQ' | 'Dept' | 'Team'
  count: number
  parentId: string | null
  ring: 0 | 1 | 2
  angle: number
  queryPrompt?: string
}

interface OrbitEdge {
  key: string
  fromId: string
  toId: string
  isPrimary: boolean
}

const DEFAULT_YAW = 0.25
const DEFAULT_PITCH_DEG = 35
const MIN_PITCH_DEG = 14
const MAX_PITCH_DEG = 72
const DEFAULT_ZOOM = 1.0
const MIN_ZOOM = 0.58
const MAX_ZOOM = 1.75
const DEFAULT_SPREAD = 1.0
const MIN_SPREAD = 0.6
const MAX_SPREAD = 2.0

const RING_1_RADIUS = 175
const RING_2_RADIUS = 310
const ROOT_Y = 78
const TEAM_Y = -72
const CAMERA_DISTANCE = 920
const PERSPECTIVE = 920
const DEG_TO_RAD = Math.PI / 180
const RING_SEGMENTS = 72

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function shortestAngleDiff(from: number, to: number) {
  let d = (to - from) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return d
}

interface Vec3 {
  x: number
  y: number
  z: number
}

function projectPoint(
  p: Vec3,
  cosY: number,
  sinY: number,
  cosP: number,
  sinP: number,
  cx: number,
  cy: number,
  effPerspective: number,
  effDistance: number
) {
  const x1 = p.x * cosY + p.z * sinY
  const z1 = -p.x * sinY + p.z * cosY
  const y2 = p.y * cosP - z1 * sinP
  const z2 = p.y * sinP + z1 * cosP
  const scale = effPerspective / Math.max(160, effDistance - z2)
  return { x: cx + x1 * scale, y: cy - y2 * scale, z: z2, scale }
}

interface OrbitalOrgTreeProps {
  onRunPrompt: (prompt: string) => void
}

export default function OrbitalOrgTree({ onRunPrompt }: OrbitalOrgTreeProps) {
  const { employees } = useHarchiq()
  const [spread, setSpread] = useState(DEFAULT_SPREAD)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const ring1Ref = useRef<SVGPathElement | null>(null)
  const ring2Ref = useRef<SVGPathElement | null>(null)
  const cardRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const edgeRefs = useRef<Map<string, SVGPathElement>>(new Map())
  const sliderRef = useRef<HTMLInputElement | null>(null)

  // Dynamically construct live Orbital Tree from Harchiq employees state
  const { nodes, edges, nodeById } = useMemo(() => {
    const outNodes: OrbitNode[] = [
      {
        id: 'harchiq',
        name: 'Harchiq',
        subtitle: 'Jaipur HQ',
        level: 'HQ',
        count: employees.length,
        parentId: null,
        ring: 0,
        angle: 0,
        queryPrompt: 'All employees',
      },
    ]
    const outEdges: OrbitEdge[] = []
    const step = (Math.PI * 2) / DEPARTMENTS.length

    DEPARTMENTS.forEach((dept, idx) => {
      const deptMembers = employees.filter((e) => e.department === dept)
      const deptLead =
        deptMembers.find((e) => e.role === 'manager' || e.role === 'hr-admin') ??
        deptMembers[0]
      const deptAngle = idx * step - Math.PI / 2
      const deptId = `dept-${idx}`

      outNodes.push({
        id: deptId,
        name: dept,
        subtitle: deptLead ? deptLead.name : 'Lead TBD',
        level: 'Dept',
        count: deptMembers.length,
        parentId: 'harchiq',
        ring: 1,
        angle: deptAngle,
        queryPrompt: `Search ${dept}`,
      })
      outEdges.push({ key: `harchiq->${deptId}`, fromId: 'harchiq', toId: deptId, isPrimary: true })

      // Up to 2 member/lead nodes per department on Ring 2
      const teamMembers = deptMembers.filter((e) => e.id !== deptLead?.id).slice(0, 2)
      const offsetRange = 0.25
      teamMembers.forEach((member, mIdx) => {
        const tOffset =
          teamMembers.length === 1 ? 0 : (mIdx / (teamMembers.length - 1) - 0.5) * 2 * offsetRange
        const tId = member.id
        outNodes.push({
          id: tId,
          name: member.name,
          subtitle: member.designation,
          level: 'Team',
          count: 1,
          parentId: deptId,
          ring: 2,
          angle: deptAngle + tOffset,
          queryPrompt: `Search ${member.id}`,
        })
        outEdges.push({ key: `${deptId}->${tId}`, fromId: deptId, toId: tId, isPrimary: false })
      })
    })

    return {
      nodes: outNodes,
      edges: outEdges,
      nodeById: new Map(outNodes.map((n) => [n.id, n])),
    }
  }, [employees])

  const getAncestors = useCallback(
    (id: string | null) => {
      const ids = new Set<string>()
      const edgeKeys = new Set<string>()
      if (!id) return { ids, edgeKeys }
      let curr = nodeById.get(id)
      while (curr) {
        ids.add(curr.id)
        if (curr.parentId) edgeKeys.add(`${curr.parentId}->${curr.id}`)
        curr = curr.parentId ? nodeById.get(curr.parentId) : undefined
      }
      return { ids, edgeKeys }
    },
    [nodeById]
  )

  const { ids: ancestorIds, edgeKeys: ancestorEdges } = useMemo(
    () => getAncestors(hoveredId),
    [hoveredId, getAncestors]
  )

  const camRef = useRef({
    yaw: DEFAULT_YAW,
    pitch: DEFAULT_PITCH_DEG * DEG_TO_RAD,
    zoom: DEFAULT_ZOOM,
    spread: DEFAULT_SPREAD,
    targetYaw: DEFAULT_YAW,
    targetPitch: DEFAULT_PITCH_DEG * DEG_TO_RAD,
    targetZoom: DEFAULT_ZOOM,
    targetSpread: DEFAULT_SPREAD,
    vx: 0,
    vy: 0,
    useTarget: false,
    hoveredId: null as string | null,
    w: 760,
    h: 440,
    liftMap: new Map<string, number>(),
  })

  const ptrRef = useRef({
    active: false,
    moved: 0,
    x: 0,
    y: 0,
    onCard: false,
  })

  useEffect(() => {
    camRef.current.hoveredId = hoveredId
  }, [hoveredId])

  useEffect(() => {
    camRef.current.targetSpread = spread
    const slider = sliderRef.current
    if (slider) {
      const pct = ((spread - MIN_SPREAD) / (MAX_SPREAD - MIN_SPREAD)) * 100
      slider.style.setProperty('--slider-progress', `${pct}%`)
    }
  }, [spread])

  // ResizeObserver prevents any viewport drift
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      camRef.current.w = el.clientWidth || 760
      camRef.current.h = el.clientHeight || 440
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let rafId = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const lerp = 1 - Math.exp(-9 * dt)
      const cam = camRef.current

      cam.spread += (cam.targetSpread - cam.spread) * (1 - Math.exp(-10 * dt))
      cam.zoom += (cam.targetZoom - cam.zoom) * (1 - Math.exp(-10 * dt))

      if (cam.useTarget) {
        const dy = shortestAngleDiff(cam.yaw, cam.targetYaw)
        const dp = cam.targetPitch - cam.pitch
        cam.yaw += dy * lerp
        cam.pitch += dp * lerp
        if (Math.abs(dy) < 0.001 && Math.abs(dp) < 0.001) {
          cam.yaw = cam.targetYaw
          cam.pitch = cam.targetPitch
          cam.useTarget = false
        }
      } else if (!ptrRef.current.active) {
        cam.yaw += cam.vx * dt
        cam.pitch = clamp(
          cam.pitch + cam.vy * dt,
          MIN_PITCH_DEG * DEG_TO_RAD,
          MAX_PITCH_DEG * DEG_TO_RAD
        )
        const damp = Math.exp(-6 * dt)
        cam.vx *= damp
        cam.vy *= damp
      }

      const cx = cam.w * 0.5
      const cy = cam.h * 0.46
      const fitScale = clamp(Math.min(cam.w / 820, cam.h / 460), 0.58, 1.05)
      const cardScaleBase = clamp(Math.min(cam.w / 860, cam.h / 470), 0.68, 0.94)
      const effP = PERSPECTIVE * cam.zoom * (0.72 + 0.28 * fitScale)
      const effD = CAMERA_DISTANCE / Math.max(0.7, fitScale)
      const s = cam.spread
      const r1 = RING_1_RADIUS * s * fitScale
      const r2 = RING_2_RADIUS * s * fitScale
      const yRoot = ROOT_Y * (0.75 + 0.25 * s) * fitScale
      const yTeam = TEAM_Y * (0.75 + 0.25 * s) * fitScale

      const cosY = Math.cos(cam.yaw)
      const sinY = Math.sin(cam.yaw)
      const cosP = Math.cos(cam.pitch)
      const sinP = Math.sin(cam.pitch)

      const ringPath = (r: number, y: number) => {
        let d = ''
        for (let i = 0; i <= RING_SEGMENTS; i++) {
          const t = (i / RING_SEGMENTS) * Math.PI * 2
          const pt = projectPoint({ x: Math.cos(t) * r, y, z: Math.sin(t) * r }, cosY, sinY, cosP, sinP, cx, cy, effP, effD)
          d += i === 0 ? `M${pt.x.toFixed(1)},${pt.y.toFixed(1)}` : `L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
        }
        return `${d}Z`
      }

      ring1Ref.current?.setAttribute('d', ringPath(r1, 0))
      ring2Ref.current?.setAttribute('d', ringPath(r2, yTeam))

      const wMap = new Map<string, Vec3>()
      const pMap = new Map<string, ReturnType<typeof projectPoint>>()
      let minZ = Infinity
      let maxZ = -Infinity

      for (const n of nodes) {
        const r = n.ring === 0 ? 0 : n.ring === 1 ? r1 : r2
        const y = n.ring === 0 ? yRoot : n.ring === 1 ? 0 : yTeam
        const wp: Vec3 = { x: Math.cos(n.angle) * r, y, z: Math.sin(n.angle) * r }
        const pp = projectPoint(wp, cosY, sinY, cosP, sinP, cx, cy, effP, effD)
        wMap.set(n.id, wp)
        pMap.set(n.id, pp)
        if (pp.z < minZ) minZ = pp.z
        if (pp.z > maxZ) maxZ = pp.z
      }

      const zSpan = Math.max(1, maxZ - minZ)
      const activeHover = cam.hoveredId
      const anc = getAncestors(activeHover)

      for (const edge of edges) {
        const el = edgeRefs.current.get(edge.key)
        const fw = wMap.get(edge.fromId)
        const tw = wMap.get(edge.toId)
        const fp = pMap.get(edge.fromId)
        const tp = pMap.get(edge.toId)
        if (!el || !fw || !tw || !fp || !tp) continue

        const cp1 = edge.isPrimary
          ? { x: tw.x * 0.35, y: fw.y * 0.88, z: tw.z * 0.35 }
          : {
              x: fw.x + (tw.x - fw.x) * 0.45,
              y: fw.y + (tw.y - fw.y) * 0.2 + 12 * fitScale,
              z: fw.z + (tw.z - fw.z) * 0.45,
            }
        const cp2 = edge.isPrimary
          ? { x: tw.x * 0.72, y: fw.y * 0.14, z: tw.z * 0.72 }
          : {
              x: fw.x + (tw.x - fw.x) * 0.78,
              y: fw.y + (tw.y - fw.y) * 0.86,
              z: fw.z + (tw.z - fw.z) * 0.78,
            }
        const c1 = projectPoint(cp1, cosY, sinY, cosP, sinP, cx, cy, effP, effD)
        const c2 = projectPoint(cp2, cosY, sinY, cosP, sinP, cx, cy, effP, effD)
        el.setAttribute(
          'd',
          `M${fp.x.toFixed(1)},${fp.y.toFixed(1)} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${tp.x.toFixed(1)},${tp.y.toFixed(1)}`
        )
      }

      for (const n of nodes) {
        const el = cardRefs.current.get(n.id)
        const pp = pMap.get(n.id)
        if (!el || !pp) continue
        const isH = activeHover === n.id
        const isA = anc.ids.has(n.id)
        const curLift = cam.liftMap.get(n.id) ?? 0
        const nextLift = curLift + ((isH ? 1 : 0) - curLift) * (1 - Math.exp(-14 * dt))
        cam.liftMap.set(n.id, nextLift)

        const depthT = (pp.z - minZ) / zSpan
        const scale = clamp(pp.scale * cardScaleBase * (1 + nextLift * 0.05), 0.56, 1.24)
        const depthOpacity = n.ring === 0 ? 1 : 0.56 + depthT * 0.44
        const finalOpacity = activeHover ? (isA ? 1 : Math.min(depthOpacity, 0.32)) : depthOpacity
        el.style.transform = `translate3d(${pp.x.toFixed(2)}px, ${(pp.y - nextLift * 5).toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`
        el.style.opacity = finalOpacity.toFixed(3)
        el.style.zIndex = String(isH ? 3000 : Math.round(1000 + pp.z))
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [nodes, edges, getAncestors])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-ui-control="true"]')) return
    const onCard = Boolean((e.target as HTMLElement).closest('[data-orbital-card="true"]'))
    ptrRef.current = { active: true, moved: 0, x: e.clientX, y: e.clientY, onCard }
    camRef.current.vx = 0
    camRef.current.vy = 0
    if (!onCard) e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = ptrRef.current
    if (!p.active) return
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    p.x = e.clientX
    p.y = e.clientY
    p.moved += Math.hypot(dx, dy)
    if (p.onCard && p.moved < 5) return
    const cam = camRef.current
    cam.useTarget = false
    cam.yaw += dx * 0.0065
    cam.pitch = clamp(cam.pitch + dy * 0.005, MIN_PITCH_DEG * DEG_TO_RAD, MAX_PITCH_DEG * DEG_TO_RAD)
    cam.vx = dx * 0.34
    cam.vy = dy * 0.25
  }

  const onPointerUp = () => {
    const p = ptrRef.current
    const wasCanvasClick = !p.onCard && p.moved < 6
    p.active = false
    setIsDragging(false)
    if (wasCanvasClick) {
      camRef.current.targetYaw = DEFAULT_YAW
      camRef.current.targetPitch = DEFAULT_PITCH_DEG * DEG_TO_RAD
      camRef.current.targetZoom = DEFAULT_ZOOM
      camRef.current.useTarget = true
    }
  }

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      camRef.current.targetZoom = clamp(
        camRef.current.targetZoom * Math.exp(-e.deltaY * 0.0014),
        MIN_ZOOM,
        MAX_ZOOM
      )
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`animate-harchiq-rise relative h-[380px] w-full select-none overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] shadow-[0_2px_12px_rgba(0,0,0,0.03)] touch-none sm:h-[440px] md:h-[500px] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      <div className="pointer-events-none absolute left-4 top-3.5 z-40">
        <div className="text-[12px] font-medium leading-tight text-[#0D0D0D]">Harchiq</div>
        <div className="text-[11px] leading-tight text-[#6E6E6E]">Org Orbital Tree</div>
      </div>

      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 1 }}>
        <path ref={ring1Ref} fill="none" stroke="#E2E2E2" strokeWidth="1" style={{ opacity: hoveredId ? 0.45 : 0.9 }} />
        <path ref={ring2Ref} fill="none" stroke="#E2E2E2" strokeWidth="1" style={{ opacity: hoveredId ? 0.45 : 0.8 }} />
        {edges.map((edge) => {
          const isH = ancestorEdges.has(edge.key)
          return (
            <path
              key={edge.key}
              ref={(el) => {
                if (el) edgeRefs.current.set(edge.key, el)
                else edgeRefs.current.delete(edge.key)
              }}
              fill="none"
              stroke={isH ? '#171717' : '#E2E2E2'}
              strokeWidth={isH ? 1.5 : 1}
              style={{ opacity: isH ? 1 : hoveredId ? 0.25 : 0.9 }}
            />
          )
        })}
      </svg>

      <div className="pointer-events-none absolute inset-0" style={{ zIndex: 2 }}>
        {nodes.map((n) => {
          const isRoot = n.ring === 0
          const isH = hoveredId === n.id
          const isA = ancestorIds.has(n.id)
          return (
            <button
              key={n.id}
              type="button"
              data-orbital-card="true"
              data-active={isH ? 'true' : 'false'}
              data-ancestor={isA && !isH ? 'true' : 'false'}
              ref={(el) => {
                if (el) cardRefs.current.set(n.id, el)
                else cardRefs.current.delete(n.id)
              }}
              onPointerEnter={() => setHoveredId(n.id)}
              onPointerLeave={() => setHoveredId((prev) => (prev === n.id ? null : prev))}
              onClick={(e) => {
                e.stopPropagation()
                if (ptrRef.current.moved >= 6) return
                if (n.queryPrompt) onRunPrompt(n.queryPrompt)
              }}
              className={`orbital-card pointer-events-auto absolute left-0 top-0 cursor-pointer rounded-2xl border border-[#E5E5E5] bg-white text-left focus:outline-none ${
                isRoot ? 'w-[152px] px-3 py-2.5' : 'w-[132px] px-2.5 py-2'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${
                    isRoot
                      ? 'h-6 w-6 bg-[#171717] text-[10px] text-white'
                      : 'h-5 w-5 bg-[#F4F4F4] text-[9px] text-[#171717]'
                  }`}
                >
                  {isRoot ? 'H' : getInitials(n.name.replace(/&/g, ' '))}
                </span>
                <span className="text-[10px] font-medium text-[#6E6E6E]">{n.level}</span>
              </div>
              <div className="mt-1.5 truncate text-[11px] font-semibold leading-tight text-[#0D0D0D]">
                {n.name}
              </div>
              <div className="truncate text-[10px] leading-tight text-[#6E6E6E]">{n.subtitle}</div>
              {n.level !== 'Team' && (
                <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[#6E6E6E]">
                  <Users className="h-2.5 w-2.5" strokeWidth={1.75} />
                  <span className="tabular-nums font-medium text-[#0D0D0D]">{n.count}</span>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Minimal floating bottom Spread pill */}
      <div
        data-ui-control="true"
        className="absolute bottom-3.5 left-1/2 z-50 flex w-[calc(100%-32px)] max-w-[260px] -translate-x-1/2 items-center gap-3 rounded-full border border-[#E5E5E5] bg-[rgba(255,255,255,0.92)] px-3.5 py-1 backdrop-blur-md"
        style={{ boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)' }}
      >
        <label htmlFor="org-spread-slider" className="shrink-0 text-[11px] font-medium text-[#525252]">
          Spread
        </label>
        <input
          ref={sliderRef}
          id="org-spread-slider"
          type="range"
          min={MIN_SPREAD}
          max={MAX_SPREAD}
          step={0.05}
          value={spread}
          aria-valuetext={`${spread.toFixed(1)}x`}
          onChange={(e) => setSpread(parseFloat(e.target.value))}
          className="orbital-slider flex-1"
        />
        <span className="w-[30px] shrink-0 text-right text-[11px] font-medium tabular-nums text-[#6E6E6E]">
          {spread.toFixed(1)}x
        </span>
      </div>
    </div>
  )
}
