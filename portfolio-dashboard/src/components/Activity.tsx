import { useMemo, useState } from 'react'
import { HOLDING_DEFS, TRANSACTIONS, type TxType } from '@/data/mock'
import { fmtDate, fmtMoney } from '@/lib/calc'
import { cn } from '@/lib/utils'
import { Card, Segmented, SectionHead } from '@/components/ui'

type Filter = 'all' | 'money' | 'trades' | 'income' | 'fees'

const FILTERS: Record<Filter, TxType[]> = {
  all: ['deposit', 'buy', 'sell', 'dividend', 'fee'],
  money: ['deposit'],
  trades: ['buy', 'sell'],
  income: ['dividend'],
  fees: ['fee'],
}

const LABEL: Record<TxType, string> = {
  deposit: 'Money added',
  buy: 'Bought',
  sell: 'Sold',
  dividend: 'Income',
  fee: 'Fee',
}

export function Activity() {
  const [filter, setFilter] = useState<Filter>('all')
  const [shown, setShown] = useState(8)

  const rows = useMemo(
    () => TRANSACTIONS.filter((t) => FILTERS[filter].includes(t.type)).slice().reverse(),
    [filter],
  )

  return (
    <div className="grid grid-cols-1 gap-[var(--gap)]">
      <Card aria-labelledby="activity-title">
        <SectionHead
          id="activity-title"
          title="Activity"
          right={
            <Segmented
              value={filter}
              onChange={(v) => {
                setFilter(v)
                setShown(8)
              }}
              label="Filter activity"
              size="sm"
              options={[
                { value: 'all', label: 'All' },
                { value: 'money', label: 'Added' },
                { value: 'trades', label: 'Trades' },
                { value: 'income', label: 'Income' },
                { value: 'fees', label: 'Fees' },
              ]}
            />
          }
        />
        <ul>
          {rows.slice(0, shown).map((t) => {
            const h = HOLDING_DEFS.find((x) => x.id === t.holdingId)
            const inflow = t.type === 'deposit' || t.type === 'sell' || t.type === 'dividend'
            return (
              <li key={t.id} className="flex items-start justify-between gap-3 border-b border-line py-2.5 last:border-b-0">
                <div className="min-w-0">
                  <div className="text-sm">
                    <span
                      className={cn(
                        'mr-2 rounded-chip border border-line px-1.5 py-0.5 text-xs text-mute',
                      )}
                    >
                      {LABEL[t.type]}
                    </span>
                    {h ? h.name : t.note}
                  </div>
                  <div className="mt-0.5 text-xs text-mute">
                    {fmtDate(t.date)}
                    {t.qty !== undefined && t.price !== undefined && t.type !== 'dividend' && (
                      <> · {t.qty} × {fmtMoney(t.price, 2)}</>
                    )}
                    {h && <> · {t.note}</>}
                  </div>
                </div>
                <div className="num text-right text-sm">
                  <span className="sr-only">{inflow ? 'Received' : 'Paid'} </span>
                  {inflow ? '+' : '−'}
                  {fmtMoney(t.amount, t.type === 'fee' ? 2 : 0).replace('−', '')}
                </div>
              </li>
            )
          })}
        </ul>
        {shown < rows.length && (
          <button
            type="button"
            onClick={() => setShown((n) => n + 10)}
            className="mt-3 rounded-inner border border-line px-3 py-1.5 text-sm text-mute transition-colors hover:border-line-strong hover:text-ink"
          >
            Show more ({rows.length - shown} older)
          </button>
        )}
      </Card>
    </div>
  )
}
