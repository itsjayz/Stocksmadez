import { useState } from 'react'
import { HoldingGraph, ViewToggle } from '@/components/Graphs'
import { HoldingDetail } from '@/components/Holdings'
import { Delta } from '@/components/ui'
import { Link } from '@/components/Link'
import { Term } from '@/components/Term'
import type { ViewMode } from '@/hooks/useSettings'
import { POSITIONS, fmtMoney, type Position, type RangeKey } from '@/lib/calc'
import { cn } from '@/lib/utils'

export interface GraphPrefs {
  view: ViewMode
  onView: (v: ViewMode) => void
  range: RangeKey
  onRange: (r: RangeKey) => void
}

/** One investment: is it up or down, its graph, and what it is. */
export function HoldingView({ p, prefs, showName }: { p: Position; prefs: GraphPrefs; showName?: boolean }) {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          {showName && <h2 className="mb-1 text-xl font-semibold tracking-tight">{p.def.name}</h2>}
          <p>
            <Delta amount={p.totalReturn} pct={p.totalReturnPct} className="text-[28px] font-semibold tracking-tight" />
          </p>
          <p className="num mt-1.5 text-sm text-mute">
            Worth {fmtMoney(p.value)} · {p.realised !== 0 ? 'paid for what you hold' : 'you paid'} {fmtMoney(p.costBasis)}
          </p>
        </div>
        <ViewToggle view={prefs.view} onView={prefs.onView} />
      </div>

      {prefs.view === 'graph' ? (
        <>
          <HoldingGraph id={p.def.id} range={prefs.range} onRange={prefs.onRange} />
          <div className="mt-8 max-w-2xl space-y-2 text-base">
            <p>{p.def.blurb}</p>
            <p className="text-mute">
              <span className="font-medium text-ink">What could hurt it: </span>
              {p.def.risk}
            </p>
            {p.def.expenseRatio !== undefined && (
              <p className="text-mute">
                <Term tip="The yearly charge the fund takes to cover running costs. Already reflected in its price.">
                  Fund charge
                </Term>
                : {p.def.expenseRatio}% a year
              </p>
            )}
          </div>
        </>
      ) : (
        <HoldingDetail p={p} />
      )}
    </div>
  )
}

/** A few investments to switch between, with the first one already open. */
function Picker({ list, label, prefs }: { list: Position[]; label: string; prefs: GraphPrefs }) {
  const [id, setId] = useState(list[0].def.id)
  const p = list.find((x) => x.def.id === id) ?? list[0]
  return (
    <div>
      {list.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={label}>
          {list.map((x) => (
            <button
              key={x.def.id}
              type="button"
              aria-pressed={x === p}
              onClick={() => setId(x.def.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-[14px] px-4 py-2.5 text-sm transition-colors',
                x === p ? 'bg-card-2 text-ink' : 'bg-card text-mute hover:text-ink',
              )}
            >
              {x.def.name}
              <Delta amount={x.totalReturnPct} pct={x.totalReturnPct} hideAmount />
            </button>
          ))}
        </div>
      )}
      <HoldingView p={p} prefs={prefs} showName />
    </div>
  )
}

/** Straight to the answer: the biggest loss is already open, with its graph. */
export function LossPage({ prefs }: { prefs: GraphPrefs }) {
  const losers = POSITIONS.filter((p) => p.totalReturnPct <= -0.0005).sort((a, b) => a.totalReturnPct - b.totalReturnPct)
  if (losers.length === 0) return <p className="text-mute">Nothing is below what you paid right now.</p>
  return (
    <div>
      <Picker list={losers} label="Investments in loss" prefs={prefs} />
      <p className="mt-6 text-sm text-mute">
        The part you still hold is a loss on paper. It can recover or fall further, and is final only if you sell.
      </p>
    </div>
  )
}

/** The user's best investments by return since they bought, best first. */
export function BestPage({ prefs }: { prefs: GraphPrefs }) {
  const best = POSITIONS.filter((p) => p.totalReturnPct >= 0.0005)
    .sort((a, b) => b.totalReturnPct - a.totalReturnPct)
    .slice(0, 3)
  return (
    <div>
      {best.length === 0 ? (
        <p className="text-mute">Nothing is in profit right now.</p>
      ) : (
        <>
          <Picker list={best} label="Best investments" prefs={prefs} />
          <p className="mt-6 text-sm text-mute">
            Ranked by return since you bought, including sales and income. Doing well so far does not mean it will continue.
          </p>
        </>
      )}
      <Link
        to={{ page: 'investments' }}
        className="mt-4 inline-block rounded-[16px] bg-card px-5 py-3 text-base text-mute transition-colors hover:bg-card-2 hover:text-ink"
      >
        View all {POSITIONS.length} investments
      </Link>
    </div>
  )
}
