import { fmtMoney, fmtPct, getGoals } from '@/lib/calc'
import { HOLDING_DEFS } from '@/data/mock'
import { Card, SectionHead } from '@/components/ui'

const monthYear = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' })

export function Goals({ detail }: { detail: 'simple' | 'standard' | 'detailed' }) {
  const goals = getGoals()
  return (
    <Card aria-labelledby="goals-title">
      <SectionHead
        id="goals-title"
        title="Your goals"
        hint={
          detail === 'simple'
            ? 'Each goal gets a share of your investments. The bar shows how far today’s value is from the target.'
            : undefined
        }
      />
      <ul className="grid gap-3 lg:grid-cols-1">
        {goals.map((g) => {
          const pct = Math.min(g.progress, 1)
          return (
            <li key={g.def.id} className="rounded-[16px] bg-card p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-medium">{g.def.name}</h3>
                <span className="text-xs text-mute">
                  {g.def.motivation} · by {monthYear(g.def.targetDate)} · {g.yearsLeft.toFixed(1)} years left
                </span>
              </div>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-bg"
                role="progressbar"
                aria-valuenow={Math.round(pct * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${g.def.name}: ${fmtPct(g.progress, 0)} of target`}
              >
                <div className="h-full rounded-full bg-accent-soft" style={{ width: `${pct * 100}%` }} />
              </div>
              <div className="num mt-2 flex justify-between text-sm">
                <span>
                  {fmtMoney(g.currentValue)} <span className="text-mute">today</span>
                </span>
                <span className="text-mute">
                  {fmtPct(g.progress, 0)} of {fmtMoney(g.def.targetAmount)}
                </span>
              </div>
              {detail === 'detailed' && (
                <>
                  <p className="mt-2 text-sm text-mute">{g.def.note}</p>
                  <p className="mt-2 flex flex-wrap gap-1.5">
                    {g.def.allocations.map((a) => (
                      <span key={a.holdingId} className="rounded-chip border border-line px-1.5 py-0.5 text-xs text-mute">
                        {HOLDING_DEFS.find((h) => h.id === a.holdingId)!.ticker}
                        {a.fraction < 1 ? ` ${Math.round(a.fraction * 100)}%` : ''}
                      </span>
                    ))}
                  </p>
                </>
              )}
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs text-faint">
        Illustrative mock goals. Progress is today’s value, not a forecast, and there is no guarantee a target will be met.
        Money for the next year or two usually belongs outside investments.
      </p>
    </Card>
  )
}
