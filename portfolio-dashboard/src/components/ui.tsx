import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { createContext, useContext, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { fmtSigned, fmtSignedPct } from '@/lib/calc'

const FramelessContext = createContext<{ active: boolean; hideTitle: boolean }>({ active: false, hideTitle: false })

export function Card({
  className,
  children,
  as: Tag = 'section',
  ...rest
}: {
  className?: string
  children: ReactNode
  as?: 'section' | 'div' | 'article'
  'aria-label'?: string
  'aria-labelledby'?: string
  id?: string
}) {
  const { active } = useContext(FramelessContext)
  return (
    <Tag
      className={cn(
        'min-w-0',
        active
          ? '[&:not(:first-child)]:border-t [&:not(:first-child)]:border-line [&:not(:first-child)]:pt-5'
          : 'rounded-card border border-line bg-card p-(--pad)',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function SectionHead({
  id,
  title,
  hint,
  right,
}: {
  id?: string
  title: string
  hint?: string
  right?: ReactNode
}) {
  const { active, hideTitle } = useContext(FramelessContext)
  const noTitle = active && hideTitle
  return (
    <div
      className={cn(
        'mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2',
        noTitle && !hint && !right && 'mb-0',
      )}
    >
      <div className="min-w-0">
        <h2 id={id} className={cn('text-base font-semibold tracking-tight', noTitle && 'sr-only')}>
          {title}
        </h2>
        {hint && <p className={cn('text-sm text-mute', !noTitle && 'mt-0.5')}>{hint}</p>}
      </div>
      {right}
    </div>
  )
}

/** Page content: cards lose their frame, because the page itself is the frame. */
export function Frameless({ hideTitle = true, children }: { hideTitle?: boolean; children: ReactNode }) {
  return <FramelessContext.Provider value={{ active: true, hideTitle }}>{children}</FramelessContext.Provider>
}

/** Signed money and percentage with an arrow, so gain/loss never relies on colour alone. */
export function Delta({
  amount,
  pct,
  decimals = 0,
  className,
  hideAmount,
}: {
  amount: number
  pct?: number
  decimals?: number
  className?: string
  hideAmount?: boolean
}) {
  const up = amount >= 0
  // A percentage that rounds to zero is neither up nor down.
  const flat = hideAmount && pct !== undefined && Math.abs(pct) < 0.0005
  const Icon = up ? ArrowUp : ArrowDown
  return (
    <span
      className={cn(
        'num inline-flex items-center gap-1 whitespace-nowrap',
        flat ? 'text-mute' : up ? 'text-gain' : 'text-loss',
        className,
      )}
    >
      {!flat && <Icon className="size-[1em]" aria-hidden="true" />}
      <span className="sr-only">{flat ? 'Flat' : up ? 'Up' : 'Down'} </span>
      {!hideAmount && fmtSigned(amount, decimals)}
      {pct !== undefined && (
        <span className={cn(!hideAmount && 'opacity-80')}>
          {hideAmount ? '' : '('}
          {fmtSignedPct(pct, 1)}
          {hideAmount ? '' : ')'}
        </span>
      )}
    </span>
  )
}

/** One figure per investment: a green or red pill with an arrow and a percentage. */
export function ChangeChip({ pct, className }: { pct: number; className?: string }) {
  const flat = Math.abs(pct * 100) < 0.05
  const up = pct >= 0
  const Icon = up ? ArrowUp : ArrowDown
  return (
    <span
      className={cn(
        'num inline-flex w-[88px] shrink-0 items-center justify-center gap-1 rounded-full px-2.5 py-1 text-sm font-medium',
        flat ? 'bg-card-2 text-mute' : up ? 'bg-gain/15 text-gain' : 'bg-loss/15 text-loss',
        className,
      )}
    >
      {!flat && <Icon className="size-3.5" aria-hidden="true" />}
      <span className="sr-only">{flat ? 'Flat' : up ? 'Up' : 'Down'} </span>
      {fmtSignedPct(pct, 1)}
    </span>
  )
}

/** Shape only, no axes or numbers. Decorative: the chip carries the meaning. */
export function Sparkline({ values, width = 72, height = 24 }: { values: number[]; width?: number; height?: number }) {
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const span = hi - lo || 1
  const pts = values
    .map(
      (v, i) =>
        `${((i / Math.max(values.length - 1, 1)) * (width - 2) + 1).toFixed(1)},${((1 - (v - lo) / span) * (height - 4) + 2).toFixed(1)}`,
    )
    .join(' ')
  return (
    <svg width={width} height={height} aria-hidden="true" className="block">
      <polyline points={pts} fill="none" stroke="#b9b9b9" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  size = 'md',
}: {
  value: T
  onChange: (v: T) => void
  options: Array<{ value: T; label: string; hint?: string }>
  label: string
  size?: 'sm' | 'md'
}) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      // Radix emits '' when the active item is clicked again; ignore that.
      onValueChange={(v) => v && onChange(v as T)}
      aria-label={label}
      className={cn('inline-flex shrink-0 rounded-inner bg-card p-1', size === 'sm' && 'ml-auto')}
    >
      {options.map((o) => (
        <ToggleGroup.Item
          key={o.value}
          value={o.value}
          title={o.hint}
          className={cn(
            'rounded-[8px] font-medium text-mute transition-colors hover:text-ink',
            'data-[state=on]:bg-card-2 data-[state=on]:text-ink',
            size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
          )}
        >
          {o.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}

export function Stat({
  label,
  value,
  sub,
  className,
}: {
  label: ReactNode
  value: ReactNode
  sub?: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <div className="text-xs uppercase tracking-wide text-mute">{label}</div>
      <div className="num mt-1 text-2xl font-semibold tracking-tight">{value}</div>
      {sub && <div className="mt-0.5 text-sm text-mute">{sub}</div>}
    </div>
  )
}

export function MockBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-chip border border-line-strong px-2 py-0.5 text-xs text-mute',
        className,
      )}
    >
      Mock data · not live prices
    </span>
  )
}
