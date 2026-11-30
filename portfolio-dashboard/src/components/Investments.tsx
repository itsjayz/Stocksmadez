import { useState } from 'react'
import {
  POSITIONS,
  fmtDate,
  fmtMoney,
  getHoldingSeries,
  getPriceChange,
  getSips,
  type Position,
} from '@/lib/calc'
import { cn } from '@/lib/utils'
import type { Detail } from '@/hooks/useSettings'
import { HoldingsTable } from '@/components/Holdings'
import { ChangeChip, Delta, Segmented, Sparkline } from '@/components/ui'
import { Link } from '@/components/Link'
import { Term } from '@/components/Term'

type Period = 'day' | 'week' | 'bought'
export type Filter = 'all' | 'up' | 'down'

/** Below this a change rounds to 0.0% and counts as neither up nor down. */
const FLAT = 0.0005

const PERIOD_NOTE: Record<Period, string> = {
  day: 'Price change on the last trading day.',
  week: 'Price change over the past week.',
  bought: 'Your total return since you bought, including sales and income.',
}

function changeFor(p: Position, period: Period) {
  if (period === 'day') return p.dayChangePct
  if (period === 'week') return getPriceChange(p.def.id, '1W')
  return p.totalReturnPct
}

/** Every investment in one view: a name, a shape, and one green or red figure. */
export function Investments({
  detail,
  initial,
}: {
  detail: Detail
  initial: Filter
}) {
  const [period, setPeriod] = useState<Period>('bought')
  const [filter, setFilter] = useState<Filter>(initial)

  const rows = POSITIONS.map((p) => ({ p, change: changeFor(p, period) })).sort((a, b) => b.change - a.change)
  const up = rows.filter((r) => r.change >= FLAT)
  const down = rows.filter((r) => r.change <= -FLAT)
  const shown = filter === 'up' ? up : filter === 'down' ? down : rows

  const filters: Array<{ key: Filter; label: string; count: number; tone: string }> = [
    { key: 'all', label: 'All', count: rows.length, tone: 'text-ink' },
    { key: 'up', label: period === 'bought' ? 'In profit' : 'Rising', count: up.length, tone: 'text-gain' },
    { key: 'down', label: period === 'bought' ? 'In loss' : 'Dropping', count: down.length, tone: 'text-loss' },
  ]

  if (detail === 'detailed' && filter === 'all') {
    return <HoldingsTable />
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-5" role="group" aria-label="Filter investments">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'text-base transition-colors',
                filter === f.key ? 'text-ink' : 'text-faint hover:text-ink',
              )}
            >
              <span className={cn('num mr-1.5 font-semibold', f.tone)}>{f.count}</span>
              {f.label}
            </button>
          ))}
        </div>
        <Segmented
          value={period}
          onChange={setPeriod}
          label="Show change over"
          size="sm"
          options={[
            { value: 'day', label: 'Last day' },
            { value: 'week', label: 'Week' },
            { value: 'bought', label: 'Since bought' },
          ]}
        />
      </div>

      {shown.length === 0 ? (
        <p className="py-10 text-center text-mute">None right now.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {shown.map(({ p, change }) => (
            <li key={p.def.id}>
              <Link
                to={{ page: 'holding', holding: p.def.id }}
                className="flex h-full min-h-[148px] w-full flex-col justify-between gap-4 rounded-[16px] bg-card p-4 text-left transition-colors hover:bg-card-2 sm:p-5"
              >
                <span>
                  <span className="block text-base font-medium leading-snug">{p.def.name}</span>
                  {detail === 'standard' && <span className="num text-sm text-mute">{fmtMoney(p.value)}</span>}
                </span>
                <span className="flex w-full items-center justify-between gap-2">
                  <ChangeChip pct={change} />
                  <span className="hidden sm:block">
                    <Sparkline values={getHoldingSeries(p.def.id, '3M')} width={60} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-xs text-faint">{PERIOD_NOTE[period]} Mock data.</p>
    </div>
  )
}

/** Only reachable when the user has a SIP. */
export function SipPage() {
  const sips = getSips()
  return (
    <div className="max-w-3xl">
      <ul className="grid gap-4 sm:grid-cols-2">
        {sips.map((x) => (
          <li key={x.def.id} className="rounded-[20px] bg-card p-6">
            <p className="text-base text-mute">{x.def.name}</p>
            <p className="num mt-3 text-[34px] font-semibold leading-none tracking-tight">
              {fmtMoney(x.monthly)} <span className="text-base font-normal text-mute">a month</span>
            </p>
            <p className="mt-3">
              <Delta amount={x.gain} pct={x.gainPct} />
            </p>
            <dl className="num mt-8 grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-mute">Put in</dt>
              <dd className="text-right">{fmtMoney(x.invested)}</dd>
              <dt className="text-mute">Worth now</dt>
              <dd className="text-right">{fmtMoney(x.value)}</dd>
              <dt className="text-mute">Instalments</dt>
              <dd className="text-right">{x.instalments}</dd>
              <dt className="text-mute">Next</dt>
              <dd className="text-right">{fmtDate(x.nextDate)}</dd>
            </dl>
            <Link
              to={{ page: 'holding', holding: x.def.id }}
              className="mt-6 block w-full text-center rounded-[12px] bg-card-2 px-4 py-2.5 text-sm text-mute transition-colors hover:text-ink"
            >
              See graph<span className="sr-only"> of {x.def.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs leading-relaxed text-faint">
        A{' '}
        <Term tip="Systematic Investment Plan: a fixed amount invested every month, whatever the price. It does not guarantee a profit.">
          SIP
        </Term>{' '}
        buys whole units here, so each month’s purchase is slightly under the planned amount. Mock data.
      </p>
    </div>
  )
}
