import { ChevronDown, ChevronUp } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { POSITIONS, fmtMoney, fmtPct, type Position } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { HoldingGraph } from '@/components/Graphs'
import { Card, Delta, SectionHead } from '@/components/ui'
import { Term } from '@/components/Term'

export function HoldingDetail({ p }: { p: Position }) {
  return (
    <div id={`h-${p.def.id}`} className="mb-3 grid gap-6 rounded-[16px] bg-card p-5 text-sm sm:grid-cols-2">
      <div className="space-y-2">
        <p>{p.def.blurb}</p>
        <p className="text-mute">
          <span className="font-medium text-ink">What could hurt it: </span>
          {p.def.risk}
        </p>
        {p.def.expenseRatio !== undefined && (
          <p className="text-mute">
            <Term tip="The yearly charge the fund takes to cover running costs. It is already reflected in its price.">
              Fund charge
            </Term>
            : {p.def.expenseRatio}% a year
          </p>
        )}
      </div>
      <dl className="num grid grid-cols-2 content-start items-center gap-x-4 gap-y-3">
        <Row k="Worth now" v={fmtMoney(p.value)} />
        <Row k={p.realised !== 0 ? 'Paid for what you hold' : 'You paid'} v={fmtMoney(p.costBasis)} />
        <Row
          k={
            <Term tip="Unrealised gain or loss: what you still hold compared with what you paid for it. It can change until you sell.">
              On paper
            </Term>
          }
          v={<Delta amount={p.unrealised} />}
        />
        {p.realised !== 0 && (
          <Row
            k={<Term tip="Realised gain or loss: from units you already sold. This one is locked in.">From sales</Term>}
            v={<Delta amount={p.realised} />}
          />
        )}
        {p.income > 0 && <Row k="Income received" v={fmtMoney(p.income)} />}
        <Row k="Units held" v={p.qty} />
      </dl>
    </div>
  )
}

function Row({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <>
      <dt className="text-mute">{k}</dt>
      <dd className="text-right">{v}</dd>
    </>
  )
}

/* Detailed: dense sortable table. */
type SortKey = 'value' | 'weight' | 'dayChange' | 'totalReturn' | 'name'

const SORTERS: Record<SortKey, (p: Position) => number | string> = {
  value: (p) => p.value,
  weight: (p) => p.weight,
  dayChange: (p) => p.dayChangePct,
  totalReturn: (p) => p.totalReturn,
  name: (p) => p.def.name,
}

const COLS = '@min-[712px]:grid-cols-[minmax(110px,1.5fr)_44px_80px_80px_88px_68px_136px_40px]'

export function HoldingsTable() {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'value', dir: -1 })
  const [open, setOpen] = useState<string | null>(null)

  const rows = useMemo(() => {
    const f = SORTERS[sort.key]
    return [...POSITIONS].sort((a, b) => {
      const x = f(a)
      const y = f(b)
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir
    })
  }, [sort])

  const header = (key: SortKey, label: string, className?: string) => (
    <button
      type="button"
      onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 }))}
      className={cn('flex items-center gap-1 text-xs text-mute hover:text-ink', className)}
      aria-label={`Sort by ${label}`}
    >
      {label}
      {sort.key === key && (sort.dir === 1 ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />)}
    </button>
  )
  const plain = (label: string) => <span className="text-right text-xs text-mute">{label}</span>

  return (
    <Card aria-labelledby="hold-title">
      <div className="@container">
      <SectionHead
        id="hold-title"
        title="Your investments"
        right={
          <label className="flex items-center gap-2 text-sm text-mute @min-[712px]:hidden">
            Sort
            <select
              value={sort.key}
              onChange={(e) => setSort({ key: e.target.value as SortKey, dir: e.target.value === 'name' ? 1 : -1 })}
              className="rounded-inner border border-line bg-bg px-2 py-1 text-ink"
            >
              <option value="value">Value</option>
              <option value="totalReturn">Total return</option>
              <option value="dayChange">Last day</option>
              <option value="weight">Weight</option>
              <option value="name">Name</option>
            </select>
          </label>
        }
      />
      <div className={cn('mb-1 hidden gap-2 border-b border-line px-2 pb-2 @min-[712px]:grid', COLS)}>
        {header('name', 'Holding')}
        {plain('Units')}
        {plain('Avg cost')}
        {plain('Price')}
        {header('value', 'Value', 'justify-end')}
        {header('dayChange', 'Last day', 'justify-end')}
        {header('totalReturn', 'Total return', 'justify-end')}
        {header('weight', 'Wt', 'justify-end')}
      </div>
      <ul>
        {rows.map((p) => {
          const isOpen = open === p.def.id
          return (
            <li key={p.def.id} className="border-b border-line last:border-b-0">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`h-${p.def.id}`}
                onClick={() => setOpen(isOpen ? null : p.def.id)}
                className={cn(
                  'grid w-full grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 px-2 py-2 text-left text-sm transition-colors hover:bg-card-2',
                  COLS,
                )}
              >
                <div className="min-w-0">
                  <div className="truncate font-medium">{p.def.name}</div>
                  <div className="truncate text-xs text-mute">
                    {p.def.ticker} · {p.def.sector}
                  </div>
                </div>
                <div className="num hidden text-right @min-[712px]:block">{p.qty}</div>
                <div className="num hidden text-right @min-[712px]:block">{fmtMoney(p.avgCost, 2)}</div>
                <div className="num hidden text-right @min-[712px]:block">{fmtMoney(p.price, 2)}</div>
                <div className="num text-right font-medium">{fmtMoney(p.value)}</div>
                <div className="hidden text-right @min-[712px]:block">
                  <Delta amount={p.dayChangePct} pct={p.dayChangePct} hideAmount />
                </div>
                <div className="col-span-2 @min-[712px]:col-span-1 @min-[712px]:text-right">
                  <Delta amount={p.totalReturn} pct={p.totalReturnPct} />
                </div>
                <div className="num hidden text-right text-mute @min-[712px]:block">{fmtPct(p.weight, 0)}</div>
              </button>
              {isOpen && (
                <div className="pb-4">
                  <HoldingDetail p={p} />
                  <HoldingGraph id={p.def.id} height={200} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs text-faint">
        Total return = unrealised change + gains from sales + income, over everything you spent buying.
      </p>
      </div>
    </Card>
  )
}
