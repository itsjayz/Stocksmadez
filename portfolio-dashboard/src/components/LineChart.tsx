import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { fmtDate } from '@/lib/calc'

/**
 * Provisional chart. The mission asks for Mono Charts or Dither Charts, whose
 * docs could not be read (HTTP 429). This is a custom SVG chart in a mono /
 * dithered style, kept behind one small interface so the library can replace
 * it without touching any caller. See memory.md.
 */

export interface ChartLine {
  key: string
  label: string
  color: string
  dashed?: boolean
  /** Fill below the line with a dithered dot pattern. */
  area?: boolean
  /** Step line (for cumulative cash added). */
  step?: boolean
}

export interface ChartPoint {
  date: string
  [key: string]: number | string
}

interface Props {
  points: ChartPoint[]
  lines: ChartLine[]
  format: (n: number) => string
  axisFormat?: (n: number) => string
  ariaLabel: string
  height?: number
}

const M = { top: 10, right: 12, bottom: 26, left: 56 }

function monthLabel(iso: string, withYear: boolean) {
  const d = new Date(iso + 'T00:00:00Z')
  return d.toLocaleDateString('en-IN', {
    month: 'short',
    ...(withYear ? { year: '2-digit' } : { day: 'numeric' }),
    timeZone: 'UTC',
  })
}

export function LineChart({ points, lines, format, axisFormat, ariaLabel, height = 280 }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  const [hover, setHover] = useState<number | null>(null)
  const uid = useId().replace(/:/g, '')

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { min, max } = useMemo(() => {
    let lo = Infinity
    let hi = -Infinity
    for (const p of points)
      for (const l of lines) {
        const v = p[l.key] as number
        if (v < lo) lo = v
        if (v > hi) hi = v
      }
    const pad = (hi - lo) * 0.1 || hi * 0.05 || 1
    return { min: lo - pad, max: hi + pad }
  }, [points, lines])

  const iw = width - M.left - M.right
  const ih = height - M.top - M.bottom
  const n = points.length
  const x = (i: number) => M.left + (n === 1 ? iw / 2 : (i / (n - 1)) * iw)
  const y = (v: number) => M.top + (1 - (v - min) / (max - min)) * ih

  const path = (l: ChartLine) => {
    let d = ''
    points.forEach((p, i) => {
      const v = p[l.key] as number
      if (i === 0) d += `M${x(i).toFixed(1)},${y(v).toFixed(1)}`
      else if (l.step) d += `H${x(i).toFixed(1)}V${y(v).toFixed(1)}`
      else d += `L${x(i).toFixed(1)},${y(v).toFixed(1)}`
    })
    return d
  }

  const yTicks = Array.from({ length: 4 }, (_, i) => min + ((max - min) * (i + 0.5)) / 4)
  const longRange = n > 150
  const xTickIdx = Array.from({ length: 5 }, (_, i) => Math.round((i / 4) * (n - 1)))

  const idxFromEvent = (clientX: number) => {
    const rect = wrap.current!.getBoundingClientRect()
    const px = clientX - rect.left - M.left
    return Math.min(n - 1, Math.max(0, Math.round((px / iw) * (n - 1))))
  }

  const onKey = (e: React.KeyboardEvent) => {
    const cur = hover ?? n - 1
    if (e.key === 'ArrowLeft') setHover(Math.max(0, cur - 1))
    else if (e.key === 'ArrowRight') setHover(Math.min(n - 1, cur + 1))
    else if (e.key === 'Home') setHover(0)
    else if (e.key === 'End') setHover(n - 1)
    else if (e.key === 'PageUp') setHover(Math.max(0, cur - Math.ceil(n / 10)))
    else if (e.key === 'PageDown') setHover(Math.min(n - 1, cur + Math.ceil(n / 10)))
    else if (e.key === 'Escape' && hover !== null) setHover(null)
    else return
    e.preventDefault()
  }

  const at = Math.min(hover ?? n - 1, n - 1)
  const spoken = `${fmtDate(points[at].date)}: ${lines.map((l) => `${l.label} ${format(points[at][l.key] as number)}`).join(', ')}`
  const hp = hover === null ? null : points[hover]
  const tipLeft = hover === null ? 0 : Math.min(Math.max(x(hover) - 80, 0), width - 168)

  // Small sampled table for screen readers.
  const sample = Array.from({ length: Math.min(6, n) }, (_, i) =>
    points[Math.round((i / Math.max(Math.min(6, n) - 1, 1)) * (n - 1))],
  )

  return (
    <div>
      <div
        ref={wrap}
        className="relative touch-pan-y select-none rounded-inner"
        style={{ height }}
        // A slider along the dates, so screen readers hear each value as the arrows move.
        role="slider"
        tabIndex={0}
        aria-label={`${ariaLabel}. Use the arrow keys to read values.`}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={n - 1}
        aria-valuenow={at}
        aria-valuetext={spoken}
        onKeyDown={onKey}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHover(n - 1)}
        onBlur={() => setHover(null)}
        onPointerMove={(e) => setHover(idxFromEvent(e.clientX))}
        onPointerLeave={() => setHover(null)}
      >
        <svg
          width={width}
          height={height}
          aria-hidden="true"
          className="block max-w-full rounded-inner"
        >
          <defs>
            {lines
              .filter((l) => l.area)
              .map((l) => (
                <g key={l.key}>
                  <pattern id={`${uid}-dots-${l.key}`} width="4" height="4" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="0.9" fill={l.color} />
                  </pattern>
                  <linearGradient id={`${uid}-fade-${l.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                  </linearGradient>
                  <mask id={`${uid}-mask-${l.key}`}>
                    <rect x="0" y="0" width={width} height={height} fill={`url(#${uid}-fade-${l.key})`} />
                  </mask>
                </g>
              ))}
          </defs>

          {yTicks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke="#333333" strokeDasharray="2 4" />
              <text x={M.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#999999" className="num">
                {(axisFormat ?? format)(t)}
              </text>
            </g>
          ))}
          {xTickIdx.map((i, k) => (
            <text
              key={i}
              x={x(i)}
              y={height - 6}
              textAnchor={k === 0 ? 'start' : k === xTickIdx.length - 1 ? 'end' : 'middle'}
              fontSize="11"
              fill="#999999"
            >
              {monthLabel(points[i].date, longRange)}
            </text>
          ))}

          {lines.map((l) => (
            <g key={l.key}>
              {l.area && (
                <path
                  d={`${path(l)}L${x(n - 1)},${M.top + ih}L${x(0)},${M.top + ih}Z`}
                  fill={`url(#${uid}-dots-${l.key})`}
                  mask={`url(#${uid}-mask-${l.key})`}
                />
              )}
              <path
                d={path(l)}
                fill="none"
                stroke={l.color}
                strokeWidth={l.area ? 2 : 1.5}
                strokeDasharray={l.dashed ? '5 4' : undefined}
                strokeLinejoin="round"
              />
            </g>
          ))}

          {hover !== null && hp && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={M.top} y2={M.top + ih} stroke="#b9b9b9" strokeDasharray="3 3" />
              {lines.map((l) => (
                <circle
                  key={l.key}
                  cx={x(hover)}
                  cy={y(hp[l.key] as number)}
                  r="4"
                  fill="#141414"
                  stroke={l.color}
                  strokeWidth="2"
                />
              ))}
            </g>
          )}
        </svg>

        {hover !== null && hp && (
          <div
            className="pointer-events-none absolute top-1 z-10 w-[168px] rounded-inner border border-line-strong bg-card-2 px-3 py-2 text-xs shadow-[0_5px_20px_#00000040]"
            style={{ left: tipLeft }}
          >
            <div className="mb-1 text-mute">{fmtDate(hp.date)}</div>
            {lines.map((l) => (
              <div key={l.key} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-mute">
                  <span className="inline-block h-0.5 w-3" style={{ background: l.color }} aria-hidden="true" />
                  {l.label}
                </span>
                <span className="num font-medium text-ink">{format(hp[l.key] as number)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="sr-only">
      <table>
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th>Date</th>
            {lines.map((l) => (
              <th key={l.key}>{l.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sample.map((p) => (
            <tr key={p.date}>
              <td>{fmtDate(p.date)}</td>
              {lines.map((l) => (
                <td key={l.key}>{format(p[l.key] as number)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  )
}
