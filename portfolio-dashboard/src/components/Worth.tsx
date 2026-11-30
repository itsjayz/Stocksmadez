import { PortfolioGraph, ViewToggle } from '@/components/Graphs'
import { Delta } from '@/components/ui'
import { Term } from '@/components/Term'
import type { ViewMode } from '@/hooks/useSettings'
import { fmtMoney, getSummary, type RangeKey } from '@/lib/calc'

export function WorthPage({
  view,
  onView,
  range,
  onRange,
}: {
  view: ViewMode
  onView: (v: ViewMode) => void
  range: RangeKey
  onRange: (r: RangeKey) => void
}) {
  const s = getSummary()
  const r: RangeKey = range === '1W' || range === '1M' || range === 'ALL' ? range : '1Y'
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="num text-[28px] font-semibold leading-tight tracking-tight">{fmtMoney(s.totalValue)}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-mute">
            <Delta amount={s.dayChange} pct={s.dayChangePct} /> on the last trading day
          </p>
        </div>
        <ViewToggle view={view} onView={onView} />
      </div>

      {view === 'graph' ? (
        <PortfolioGraph range={r} onRange={onRange} height={260} />
      ) : (
        <>
          <dl className="num grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['You put in', fmtMoney(s.contributed)],
              ['Invested now', fmtMoney(s.holdingsValue)],
              ['Cash', fmtMoney(s.cash)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[16px] bg-card p-5">
                <dt className="text-sm text-mute">{k}</dt>
                <dd className="mt-1.5 text-lg font-semibold">{v}</dd>
              </div>
            ))}
            <div className="rounded-[16px] bg-card p-5">
              <dt className="text-sm text-mute">
                <Term tip="Dividends and fund interest received, minus fees paid. Already in your cash.">Income − fees</Term>
              </dt>
              <dd className="mt-1.5 text-lg font-semibold">{fmtMoney(s.dividends - s.fees)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-mute">Invested now plus cash is what it is worth today. Mock data.</p>
        </>
      )}
    </div>
  )
}
