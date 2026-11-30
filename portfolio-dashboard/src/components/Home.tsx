import { ArrowDown, ArrowUp } from 'lucide-react'
import * as m from 'motion/react-m'
import { MOCK_TIMESTAMP_LABEL } from '@/data/mock'
import {
  POSITIONS,
  fmtMoney,
  fmtPct,
  fmtSigned,
  fmtSignedPct,
  getGoals,
  getNifty,
  getPeriodChange,
  getSips,
  getSummary,
} from '@/lib/calc'
import { cn } from '@/lib/utils'
import { isPlainClick } from '@/components/Link'
import { hrefOf, type Target } from '@/hooks/useNav'

type Tone = 'up' | 'down'

interface Item {
  id: string
  kind: 'card' | 'bar'
  label: string
  value: string
  note?: string
  tone?: Tone
  /** The one isolated element while the data has the emphasis. */
  filled?: boolean
  /** What the chip says, when it differs from the card. */
  chip?: { label?: string; value: string; tone?: Tone }
  to: Target
}

const MOVE = { duration: 0.4, ease: [0.2, 0, 0, 1] as const }

/**
 * Three cards with a slim bar under each. When the AI has the focus (`small`)
 * the same elements scale down into one row of chips: nothing is replaced.
 * SIP and Nifty exist only when the user holds them.
 */
export function Home({
  go,
  security,
  small,
  onRestore,
  onAskLoss,
}: {
  go: (to: Target) => void
  security: boolean
  small: boolean
  /** Scale the cards back up. */
  onRestore: () => void
  onAskLoss: () => void
}) {
  const s = getSummary()
  const week = getPeriodChange('1W')
  const winners = POSITIONS.filter((p) => p.totalReturnPct >= 0.0005).sort((a, b) => b.totalReturnPct - a.totalReturnPct)
  const losers = POSITIONS.filter((p) => p.totalReturnPct <= -0.0005).sort((a, b) => a.totalReturnPct - b.totalReturnPct)
  const sips = getSips()
  const nifty = getNifty()
  const goal = [...getGoals()].sort((a, b) => a.def.targetDate.localeCompare(b.def.targetDate))[0]
  const up = s.gain >= 0
  const of = (n: number) => (n === 0 ? 'None' : `${n} of ${POSITIONS.length}`)
  const recent = security ? { amount: week.marketChange, pct: week.pct } : { amount: s.dayChange, pct: s.dayChangePct }

  const items: Item[] = [
    {
      id: 'worth',
      kind: 'card',
      filled: true,
      label: 'Worth today',
      value: fmtMoney(s.totalValue),
      note: `${fmtSigned(recent.amount)} ${security ? 'this week' : 'on the last trading day'}`,
      chip: {
        label: fmtMoney(s.totalValue),
        value: fmtPct(Math.abs(recent.pct)),
        tone: recent.amount >= 0 ? 'up' : 'down',
      },
      to: { page: 'chart' },
    },
    {
      id: 'gain',
      kind: 'card',
      label: up ? 'Profit' : 'Loss',
      value: fmtSigned(s.gain),
      tone: up ? 'up' : 'down',
      note: `${fmtSignedPct(s.gainPct)} since you started`,
      to: { page: up ? 'profit' : 'loss' },
    },
    up
      ? {
          id: 'other',
          kind: 'card',
          label: 'In loss',
          value: of(losers.length),
          tone: losers.length ? 'down' : undefined,
          note: losers.length
            ? `${losers[0].def.name} ${fmtSignedPct(losers[0].totalReturnPct)}`
            : 'Nothing is below what you paid',
          to: { page: losers.length ? 'loss' : 'investments' },
        }
      : {
          // Overall loss: the red figure is already beside this, so show what is still up.
          id: 'other',
          kind: 'card',
          label: 'In profit',
          value: of(winners.length),
          tone: winners.length ? 'up' : undefined,
          note: winners.length
            ? `${winners[0].def.name} ${fmtSignedPct(winners[0].totalReturnPct)}`
            : 'All are below what you paid',
          to: winners.length ? { page: 'investments', filter: 'up' } : { page: 'loss' },
        },
  ]
  if (security) {
    items.push({ id: 'goal', kind: 'bar', label: goal.def.name, value: fmtPct(goal.progress, 0), chip: { label: 'Goal', value: fmtPct(goal.progress, 0) }, to: { page: 'goals' } })
  }
  items.push(
    winners.length
      ? {
          id: 'best',
          kind: 'bar',
          label: `Best: ${winners[0].def.name}`,
          value: fmtSignedPct(winners[0].totalReturnPct),
          tone: 'up',
          // With a goal chip in the row as well, the name would push the last chip off screen.
          chip: { value: `${security ? '' : `${winners[0].def.name} `}${fmtSignedPct(winners[0].totalReturnPct)}`, tone: 'up', label: 'Best' },
          to: { page: 'best' },
        }
      : { id: 'all', kind: 'bar', label: 'Investments', value: String(POSITIONS.length), to: { page: 'investments' } },
  )
  if (sips.length > 0) {
    const monthly = fmtMoney(sips.reduce((t, x) => t + x.monthly, 0))
    items.push({ id: 'sip', kind: 'bar', label: 'SIP', value: `${monthly} a month`, chip: { value: `${monthly}/mo` }, to: { page: 'sip' } })
  }
  if (nifty) {
    items.push({
      id: 'nifty',
      kind: 'bar',
      label: 'Nifty 50',
      value: fmtSignedPct(nifty.totalReturnPct),
      tone: nifty.totalReturnPct >= 0 ? 'up' : 'down',
      to: { page: 'nifty' },
    })
  }
  const bars = items.filter((i) => i.kind === 'bar').length
  const barSpan = ['', 'sm:col-span-6', 'sm:col-span-3', 'sm:col-span-2', 'sm:col-span-3'][bars]

  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <h1 tabIndex={-1} className="sr-only outline-none">
        Your portfolio
      </h1>
      <m.div
        layoutScroll
        className={cn(small && 'relative -mx-4 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0')}
      >
        <div
          className={cn(
            small ? 'flex w-full min-w-max gap-2' : 'grid grid-cols-6 gap-3 sm:gap-5',
          )}
        >
          {items.map((item) => (
            <Tile
              key={item.id}
              item={item}
              small={small}
              onOpen={small ? onRestore : () => go(item.to)}
              className={
                item.kind === 'bar'
                  ? cn('col-span-6', barSpan)
                  : item.filled
                    ? 'col-span-6 sm:col-span-2'
                    : 'col-span-3 sm:col-span-2'
              }
            />
          ))}
        </div>
      </m.div>

      {!small && (
        <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.15 }}>
          {!up && (
            <p className="mx-auto mt-8 max-w-[560px] text-center text-base leading-relaxed text-mute">
              {s.unrealised < 0
                ? `${fmtMoney(-s.unrealised)} of loss is on paper. It can recover or fall further, and is final only if you sell.`
                : 'This loss comes from sales and fees, so it is already final.'}{' '}
              <button
                type="button"
                onClick={onAskLoss}
                className="text-ink underline decoration-faint underline-offset-4 transition-colors hover:decoration-ink"
              >
                Help me understand
              </button>
            </p>
          )}
          <p className="mt-5 text-center text-xs text-faint">{MOCK_TIMESTAMP_LABEL}</p>
        </m.div>
      )}
    </div>
  )
}

function Arrow({ tone, className }: { tone?: Tone; className?: string }) {
  if (!tone) return null
  const Icon = tone === 'up' ? ArrowUp : ArrowDown
  return (
    <>
      <Icon className={cn('inline-block shrink-0', className)} strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{tone === 'up' ? 'Up' : 'Down'}</span>
    </>
  )
}

const toneText = (tone?: Tone) => (tone === 'up' ? 'text-gain' : tone === 'down' ? 'text-loss' : '')

/** One element in three sizes: card, bar, or chip. Motion animates between them. */
function Tile({
  item,
  small,
  className,
  onOpen,
}: {
  item: Item
  small: boolean
  className: string
  onOpen: () => void
}) {
  const { label, value, note, tone, kind, filled, chip } = item
  const big = kind === 'card' && !small
  const lit = filled && !small

  return (
    <m.a
      layout
      transition={MOVE}
      // A real link, so a card can be opened in a new tab or bookmarked.
      href={hrefOf(small ? { page: 'home' } : item.to)}
      onClick={(e) => {
        if (!isPlainClick(e)) return
        e.preventDefault()
        onOpen()
      }}
      style={{ borderRadius: small ? 14 : kind === 'card' ? 20 : 16 }}
      className={cn(
        'relative text-left transition-colors duration-300',
        lit ? 'bg-accent text-white hover:bg-accent-hover' : 'bg-card hover:bg-card-2',
        small
          ? 'flex h-11 grow items-center justify-center gap-2 whitespace-nowrap px-3 text-sm'
          : cn(
              className,
              big
                ? 'flex min-h-[132px] flex-col justify-between p-5 sm:min-h-[208px] sm:p-7'
                : 'flex items-center justify-between gap-3 px-5 py-3.5 text-base sm:px-7 sm:py-4',
            ),
      )}
    >
      <m.span
        layout="position"
        transition={MOVE}
        className={cn('num', big && 'text-base', lit ? 'text-white/85' : 'text-mute', small && filled && 'text-ink')}
      >
        {small ? (chip?.label ?? label) : label}
      </m.span>

      <m.span layout="position" transition={MOVE} className="block">
        <span
          className={cn(
            'num flex items-center gap-1 whitespace-nowrap',
            big ? 'font-normal leading-none tracking-tight' : 'font-medium',
            big && (filled ? 'text-[40px] sm:text-[44px]' : 'text-2xl sm:text-[34px]'),
            toneText(small && chip ? chip.tone : tone),
          )}
        >
          {small && chip ? chip.value : value}
          <Arrow tone={small && chip ? chip.tone : tone} className={big ? 'size-5 sm:size-7' : 'size-4'} />
        </span>
        {small && <span className="sr-only">. Back to your portfolio</span>}
        {big && <span className={cn('num mt-2.5 block text-sm', lit ? 'text-white/85' : 'text-mute')}>{note}</span>}
      </m.span>
    </m.a>
  )
}
