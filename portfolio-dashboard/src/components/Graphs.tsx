import { useMemo, useState } from 'react'
import { LineChart } from '@/components/LineChart'
import { Delta, Segmented } from '@/components/ui'
import {
  RANGE_LABEL,
  fmtDate,
  fmtMoney,
  fmtSigned,
  getHoldingPoints,
  getPeriodChange,
  getProfitSeries,
  getValueSeries,
  firstBought,
  getAdvancedMetrics,
  getIndexSeries,
  type RangeKey,
} from '@/lib/calc'
import { BENCHMARK_NAME } from '@/data/mock'
import type { ViewMode } from '@/hooks/useSettings'
import type { AIAnswer } from '@/lib/ai'

const GAIN = '#34c46d'
const LOSS = '#ff7a73'
const MUTE = '#b9b9b9'

const HOLDING_RANGES: Array<{ value: RangeKey; label: string }> = [
  { value: '1W', label: '1W' },
  { value: '1M', label: '1M' },
  { value: '1Y', label: '1Y' },
  { value: '5Y', label: '5Y' },
]
/** The portfolio itself began in September 2025, so there is no 5-year view of it. */
const PORTFOLIO_RANGES: Array<{ value: RangeKey; label: string }> = [
  { value: '1W', label: '1W' },
  { value: '1M', label: '1M' },
  { value: '1Y', label: '1Y' },
  { value: 'ALL', label: 'All' },
]

const axisMoney = (n: number) => {
  const a = Math.abs(n)
  const sign = n < 0 ? '−' : ''
  if (a >= 100000) return `${sign}₹${(a / 100000).toFixed(1)}L`
  if (a >= 10000) return `${sign}₹${Math.round(a / 1000)}k`
  return fmtMoney(n)
}

/** Some people decide from a graph, others from figures. The choice is remembered. */
export function ViewToggle({ view, onView }: { view: ViewMode; onView: (v: ViewMode) => void }) {
  return (
    <Segmented<ViewMode>
      value={view}
      onChange={onView}
      label="Show as"
      size="sm"
      options={[
        { value: 'graph', label: 'Graph' },
        { value: 'numbers', label: 'Numbers' },
      ]}
    />
  )
}

function useRange(range: RangeKey | undefined, onRange: ((r: RangeKey) => void) | undefined, initial: RangeKey) {
  const [own, setOwn] = useState<RangeKey>(initial)
  return [range ?? own, onRange ?? setOwn] as const
}

interface RangeProps {
  /** Controlled when given; otherwise the graph keeps its own. */
  range?: RangeKey
  onRange?: (r: RangeKey) => void
  initial?: RangeKey
  height?: number
}

function Head({
  amount,
  pct,
  note,
  range,
  onRange,
  ranges,
}: {
  amount: number
  pct?: number
  note: string
  range: RangeKey
  onRange: (r: RangeKey) => void
  ranges: typeof HOLDING_RANGES
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-mute">
        <Delta amount={amount} pct={pct} className="text-base font-semibold" />
        {note}
      </p>
      <Segmented value={range} onChange={onRange} options={ranges} label="Time range" size="sm" />
    </div>
  )
}

/** Unit price of one investment, with what the user paid as a reference line. */
export function HoldingGraph({ id, height = 260, initial = '1Y', ...r }: RangeProps & { id: string }) {
  const [range, setRange] = useRange(r.range, r.onRange, initial)
  const points = useMemo(() => getHoldingPoints(id, range), [id, range])
  const first = points[0]
  const last = points[points.length - 1]
  const change = last.price - first.price
  const bought = firstBought(id)

  return (
    <div>
      <Head
        amount={change}
        pct={change / first.price}
        note={`per unit, ${RANGE_LABEL[range]}`}
        range={range}
        onRange={setRange}
        ranges={HOLDING_RANGES}
      />
      <LineChart
        points={points}
        lines={[
          { key: 'price', label: 'Price', color: change >= 0 ? GAIN : LOSS, area: true },
          { key: 'cost', label: 'You paid', color: MUTE, dashed: true },
        ]}
        format={(n) => fmtMoney(n, 2)}
        axisFormat={axisMoney}
        ariaLabel={`Unit price from ${fmtDate(first.date)} to ${fmtDate(last.date)}, with your average price paid`}
        height={height}
      />
      <p className="mt-2 text-xs text-faint">
        Dashed line: your average price.{bought > first.date && ` You first bought on ${fmtDate(bought)}.`} Mock prices.
        Past performance does not predict future returns.
      </p>
    </div>
  )
}

/** Value of the whole portfolio beside the money put in. */
export function PortfolioGraph({ height = 240, initial = '1Y', ...r }: RangeProps) {
  const [range, setRange] = useRange(r.range, r.onRange, initial)
  const points = useMemo(
    () => getValueSeries(range).map((p) => ({ date: p.date, value: p.value, contributed: p.contributed })),
    [range],
  )
  const change = useMemo(() => getPeriodChange(range), [range])
  return (
    <div>
      <Head
        amount={change.marketChange}
        pct={change.pct}
        note={RANGE_LABEL[range]}
        range={range}
        onRange={setRange}
        ranges={PORTFOLIO_RANGES}
      />
      <LineChart
        points={points}
        lines={[
          { key: 'value', label: 'Worth', color: '#a592ff', area: true },
          { key: 'contributed', label: 'You put in', color: MUTE, dashed: true, step: true },
        ]}
        format={(n) => fmtMoney(n)}
        axisFormat={axisMoney}
        ariaLabel={`Portfolio value and money put in, ${RANGE_LABEL[range]}`}
        height={height}
      />
      <p className="mt-2 text-xs text-faint">Dashed line: money you put in. The change above leaves out money you added. Mock data.</p>
    </div>
  )
}

/** Profit or loss over time, against a zero line. */
export function ProfitGraph({ height = 240, initial = 'ALL', ...r }: RangeProps) {
  const [range, setRange] = useRange(r.range, r.onRange, initial)
  const points = useMemo(() => getProfitSeries(range).map((p) => ({ ...p, zero: 0 })), [range])
  const first = points[0]
  const last = points[points.length - 1]
  return (
    <div>
      <Head
        amount={last.profit - first.profit}
        note={RANGE_LABEL[range]}
        range={range}
        onRange={setRange}
        ranges={PORTFOLIO_RANGES}
      />
      <LineChart
        points={points}
        lines={[
          { key: 'profit', label: 'Profit', color: last.profit >= 0 ? GAIN : LOSS, area: true },
          { key: 'zero', label: 'Break even', color: MUTE, dashed: true },
        ]}
        format={(n) => fmtSigned(n)}
        axisFormat={axisMoney}
        ariaLabel={`Profit or loss, ${RANGE_LABEL[range]}`}
        height={height}
      />
      <p className="mt-2 text-xs text-faint">Dashed line: break even. Mock data.</p>
    </div>
  )
}

/** Portfolio against the index, both starting at 100. */
export function BenchmarkGraph({ height = 240, initial = '1Y', ...r }: RangeProps) {
  const [range, setRange] = useRange(r.range, r.onRange, initial)
  const points = useMemo(
    () => getIndexSeries(range).map((p) => ({ date: p.date, portfolio: p.portfolio, benchmark: p.benchmark })),
    [range],
  )
  const m = useMemo(() => getAdvancedMetrics(range), [range])
  const diff = (m.portfolioReturn - m.benchmarkReturn) * 100
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="num text-sm text-mute">
          {Math.abs(diff).toFixed(1)} points {diff >= 0 ? 'ahead' : 'behind'}, {RANGE_LABEL[range]}
        </p>
        <Segmented value={range} onChange={setRange} options={PORTFOLIO_RANGES} label="Time range" size="sm" />
      </div>
      <LineChart
        points={points}
        lines={[
          { key: 'portfolio', label: 'You', color: '#a592ff', area: true },
          { key: 'benchmark', label: 'Index', color: MUTE, dashed: true },
        ]}
        format={(n) => n.toFixed(1)}
        ariaLabel={`Growth of 100 for you and the ${BENCHMARK_NAME}, ${RANGE_LABEL[range]}`}
        height={height}
      />
      <p className="mt-2 text-xs text-faint">Dashed line: {BENCHMARK_NAME}. Both start at 100. Mock data.</p>
    </div>
  )
}

/** The graph that belongs to an answer or a report. */
export function AnswerGraph({ graph }: { graph: NonNullable<AIAnswer['graph']> }) {
  if (graph.kind === 'holding') return <HoldingGraph id={graph.id!} initial={graph.range} height={200} />
  if (graph.kind === 'profit') return <ProfitGraph initial={graph.range} height={200} />
  if (graph.kind === 'benchmark') return <BenchmarkGraph initial={graph.range} height={200} />
  return <PortfolioGraph initial={graph.range} height={200} />
}
