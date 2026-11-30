import { useMemo } from 'react'
import { BENCHMARK_NAME } from '@/data/mock'
import {
  fmtDate,
  fmtDateShort,
  fmtPct,
  fmtSignedPct,
  getAdvancedMetrics,
  getConcentration,
  getIndexSeries,
  type RangeKey,
} from '@/lib/calc'
import { Card, SectionHead, Segmented } from '@/components/ui'
import { Term } from '@/components/Term'
import { LineChart, type ChartLine } from '@/components/LineChart'

const RANGES: Array<{ value: RangeKey; label: string }> = [
  { value: '3M', label: '3M' },
  { value: '1Y', label: '1Y' },
  { value: 'ALL', label: 'All' },
]

const LINES: ChartLine[] = [
  { key: 'portfolio', label: 'Your portfolio', color: '#a592ff', area: true },
  { key: 'benchmark', label: BENCHMARK_NAME, color: '#b9b9b9', dashed: true },
]

export function Analyse({
  range,
  onRange,
}: {
  range: RangeKey
  onRange: (r: RangeKey) => void
}) {
  // Analyse offers longer windows only: short ones make annualised figures misleading.
  const r: RangeKey = range === '1W' || range === '1M' ? '3M' : range
  const m = useMemo(() => getAdvancedMetrics(r), [r])
  const series = useMemo(() => getIndexSeries(r), [r])
  const c = getConcentration()
  const short = m.days < 365
  const beat = m.portfolioReturn - m.benchmarkReturn

  return (
    <div className="grid grid-cols-1 gap-[var(--gap)]">
      <Card aria-labelledby="an-title">
        <SectionHead
          id="an-title"
          title="Performance vs benchmark"
          hint="Both lines start at 100 and ignore when you added money, so they compare fairly."
          right={<Segmented value={r} onChange={onRange} options={RANGES} label="Analysis period" size="sm" />}
        />
        <dl className="num mb-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Metric
            label={
              <Term tip="Your return with the effect of deposits removed (time-weighted). It measures how the investments did, not how much you added.">
                Return
              </Term>
            }
            value={fmtSignedPct(m.portfolioReturn)}
            note={`${fmtDateShort(series[0].date)} to ${fmtDateShort(series[series.length - 1].date)}`}
          />
          <Metric
            label={`${BENCHMARK_NAME}`}
            value={fmtSignedPct(m.benchmarkReturn)}
            note={`You ${beat >= 0 ? 'ahead by' : 'behind by'} ${fmtPct(Math.abs(beat), 1)} pts`}
          />
          <Metric
            label={
              <Term tip="CAGR: the steady yearly rate that would give the same total return. Over less than a year it exaggerates, so treat it with caution.">
                CAGR
              </Term>
            }
            value={fmtSignedPct(m.cagr)}
            note={short ? 'Short period: annualised, treat with caution' : 'Annualised, time-weighted'}
          />
          <Metric
            label={
              <Term tip="Volatility: how much daily returns swing, scaled to a year. Higher means a bumpier ride. It is a measure of past movement, not a forecast.">
                Volatility
              </Term>
            }
            value={fmtPct(m.volatility, 1)}
            note="Annualised, daily returns"
          />
          <Metric
            label={
              <Term tip="Max drawdown: the biggest fall from a peak to a later low in this period, before any recovery.">
                Max drawdown
              </Term>
            }
            value={fmtPct(m.maxDrawdown, 1)}
            note={`${fmtDateShort(m.drawdownFrom)} to ${fmtDateShort(m.drawdownTo)}`}
          />
        </dl>
        <LineChart
          points={series.map((p) => ({ date: p.date, portfolio: p.portfolio, benchmark: p.benchmark }))}
          lines={LINES}
          format={(n) => n.toFixed(1)}
          ariaLabel={`Growth of 100 for your portfolio versus ${BENCHMARK_NAME}, ${fmtDate(series[0].date)} to ${fmtDate(series[series.length - 1].date)}`}
          height={260}
        />
        <p className="mt-3 text-xs leading-relaxed text-faint">
          Illustrative mock data. The benchmark is a fictional index. Past performance does not predict future returns.
        </p>
      </Card>

      <Card aria-labelledby="conc-title">
        <SectionHead id="conc-title" title="Concentration" hint="How much depends on a few holdings or one sector." />
        <dl className="num grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Metric label="Largest holding" value={fmtPct(c.topHolding.weight, 1)} note={c.topHolding.def.ticker} />
          <Metric label="Largest sector" value={fmtPct(c.topSector.weight, 1)} note={c.topSector.label} />
          <Metric label="Top 3 holdings" value={fmtPct(c.topThreeWeight, 1)} note="Share of investments" />
          <Metric
            label={
              <Term tip="How many equal-sized holdings would give the same spread. Eight holdings of very different sizes can behave like fewer.">
                Effective holdings
              </Term>
            }
            value={c.effectiveHoldings.toFixed(1)}
            note={`HHI ${c.hhi.toFixed(3)}`}
          />
        </dl>
      </Card>
    </div>
  )
}

function Metric({ label, value, note }: { label: React.ReactNode; value: string; note?: string }) {
  return (
    <div>
      <dt className="flex min-h-6 items-center text-xs uppercase tracking-wide text-mute">{label}</dt>
      <dd className="mt-1 text-xl font-semibold">{value}</dd>
      {note && <dd className="mt-0.5 text-xs text-mute">{note}</dd>}
    </div>
  )
}
