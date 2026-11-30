import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Activity } from '@/components/Activity'
import { ProfitGraph, ViewToggle } from '@/components/Graphs'
import { Delta, Segmented, Sparkline } from '@/components/ui'
import { Link } from '@/components/Link'
import { Term } from '@/components/Term'
import type { ViewMode } from '@/hooks/useSettings'
import { POSITIONS, fmtMoney, fmtSigned, getHoldingSeries, getSummary, type Position } from '@/lib/calc'

/** One investment as a row: name, shape, and profit or loss. Opens its graph. */
function CompanyRow({ p }: { p: Position }) {
  return (
    <li>
      <Link
        to={{ page: 'holding', holding: p.def.id }}
        className="flex w-full items-center gap-4 rounded-[16px] bg-card px-5 py-3 text-left transition-colors hover:bg-card-2"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-medium">{p.def.name}</span>
          <span className="block truncate text-sm text-mute">{p.def.sector}</span>
        </span>
        <span className="hidden sm:block">
          <Sparkline values={getHoldingSeries(p.def.id, '1Y')} width={88} />
        </span>
        <Delta amount={p.totalReturn} pct={p.totalReturnPct} className="text-sm font-medium" />
        <ChevronRight className="size-4 shrink-0 text-faint" aria-hidden="true" />
      </Link>
    </li>
  )
}

/** Total, then a few companies behind it, then a way to see all of them. */
export function ProfitPage({
  view,
  onView,
}: {
  view: ViewMode
  onView: (v: ViewMode) => void
}) {
  const s = getSummary()
  const best = POSITIONS.filter((p) => p.def.kind === 'stock' && p.totalReturn > 0)
    .sort((a, b) => b.totalReturn - a.totalReturn)
    .slice(0, 3)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Delta amount={s.gain} pct={s.gainPct} className="text-[28px] font-semibold tracking-tight" />
        <ViewToggle view={view} onView={onView} />
      </div>

      {view === 'graph' ? (
        <ProfitGraph initial="1Y" height={190} />
      ) : (
        <>
          <dl className="num grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Cell
              label={
                <Term tip="Unrealised: the change in value of what you still hold. It can go up or down until you sell.">
                  On paper
                </Term>
              }
              value={fmtSigned(s.unrealised)}
            />
            <Cell
              label={<Term tip="Realised: gain or loss from units you have already sold. It is locked in.">From sales</Term>}
              value={fmtSigned(s.realised)}
            />
            <Cell label="Income" value={fmtSigned(s.dividends)} />
            <Cell label="Fees" value={fmtSigned(-s.fees, 2)} />
          </dl>
          <p className="num mt-4 text-sm text-mute">
            Together that is {fmtSigned(s.gain)} on {fmtMoney(s.contributed)} you put in. Mock data.
          </p>
        </>
      )}

      <div className="mb-3 mt-8 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight">Companies making you the most</h2>
        <Link
          to={{ page: 'activity' }}
          className="inline-flex items-center gap-1 rounded-inner py-1.5 text-sm text-mute transition-colors hover:text-ink"
        >
          View all activity <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {best.length === 0 ? (
        <p className="text-mute">No company is in profit right now.</p>
      ) : (
        <ul className="space-y-3">
          {best.map((p) => (
            <CompanyRow key={p.def.id} p={p} />
          ))}
        </ul>
      )}
    </div>
  )
}

function Cell({ label, value }: { label: React.ReactNode; value: string }) {
  return (
    <div className="rounded-[16px] bg-card p-5">
      <dt className="text-sm text-mute">{label}</dt>
      <dd className="mt-1.5 text-lg font-semibold">{value}</dd>
    </div>
  )
}

/** Every company and fund, or every transaction. */
export function ActivityPage() {
  const [tab, setTab] = useState<'companies' | 'transactions'>('companies')
  const rows = [...POSITIONS].sort((a, b) => b.totalReturn - a.totalReturn)
  return (
    <div>
      <div className="mb-6 flex">
        <Segmented
          size="sm"
          value={tab}
          onChange={setTab}
          label="Show"
          options={[
            { value: 'companies', label: `All ${POSITIONS.length} companies and funds` },
            { value: 'transactions', label: 'Transactions' },
          ]}
        />
      </div>
      {tab === 'companies' ? (
        <ul className="space-y-3">
          {rows.map((p) => (
            <CompanyRow key={p.def.id} p={p} />
          ))}
        </ul>
      ) : (
        <Activity />
      )}
    </div>
  )
}
