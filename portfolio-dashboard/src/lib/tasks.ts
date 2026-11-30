import type { AIAnswer, Line } from '@/lib/ai'
import {
  POSITIONS,
  byGeography,
  byKind,
  bySector,
  fmtDate,
  fmtDateShort,
  fmtMoney,
  fmtPct,
  fmtSigned,
  fmtSignedPct,
  getAdvancedMetrics,
  getConcentration,
  getGoals,
  getPeriodChange,
  getPriceChange,
  getSummary,
  worstEquityDrawdown,
  type RangeKey,
  type Slice,
} from '@/lib/calc'
import { BENCHMARK_NAME, MOCK_TODAY } from '@/data/mock'

/**
 * Tasks produce a structured document from the portfolio data. They never
 * place an order, move money or change anything.
 */

type Cell = Pick<Line, 'value' | 'tone'>

export interface ReportSection {
  title: string
  /** Column headings after the first (the row label). */
  head: string[]
  rows: Array<{ label: string; cells: Cell[]; total?: boolean }>
  note?: string
}

export interface Report {
  intent: string
  title: string
  summary: string
  indicator?: AIAnswer['indicator']
  sections: ReportSection[]
  cannotConfirm?: string
  period: string
  graph?: AIAnswer['graph']
}

const tone = (n: number): Cell['tone'] => (Math.abs(n) < 1e-9 ? 'flat' : n > 0 ? 'up' : 'down')
const money = (n: number): Cell => ({ value: fmtSigned(n), tone: tone(n) })
const pct = (n: number): Cell => ({ value: fmtSignedPct(n), tone: Math.abs(n) < 0.0005 ? 'flat' : tone(n) })
const plain = (value: string): Cell => ({ value })

function weekly(): Report {
  const p = getPeriodChange('1W')
  const movers = [...p.byHolding].sort((a, b) => a.amount - b.amount)
  return {
    intent: 'weekly',
    title: 'Weekly performance report',
    summary: `Your portfolio ${p.marketChange >= 0 ? 'rose' : 'fell'} ${fmtMoney(Math.abs(p.marketChange))} this week. ${movers.filter((m) => m.amount > 0).length} of ${POSITIONS.length} investments rose.`,
    indicator: {
      label: p.marketChange >= 0 ? 'Up' : 'Down',
      value: `${fmtSigned(p.marketChange)} (${fmtSignedPct(p.pct, 2)})`,
      tone: tone(p.marketChange),
      note: 'past week',
    },
    sections: [
      {
        title: 'Summary',
        head: ['Amount'],
        rows: [
          { label: 'Start of week', cells: [plain(fmtMoney(p.startValue))] },
          { label: 'Money you added', cells: [plain(fmtMoney(p.contributed))] },
          { label: 'Market change', cells: [money(p.marketChange)] },
          { label: 'Now', cells: [plain(fmtMoney(p.endValue))], total: true },
        ],
      },
      {
        title: 'Every investment',
        head: ['Change', 'Price'],
        rows: [
          ...movers.map((m) => ({ label: m.def.name, cells: [money(m.amount), pct(getPriceChange(m.def.id, '1W'))] })),
          ...(p.income > 0 ? [{ label: 'Income', cells: [money(p.income), plain('')] }] : []),
          ...(p.fees > 0 ? [{ label: 'Fees', cells: [plain(fmtSigned(-p.fees, 2)), plain('')] }] : []),
          { label: 'Market change', cells: [money(p.marketChange), plain('')], total: true },
        ],
      },
    ],
    cannotConfirm: 'The mock data has no news, so this report cannot say why prices moved.',
    period: `${fmtDate(p.startDate)} to ${fmtDate(p.endDate)}, last 5 trading days`,
    graph: { kind: 'portfolio', range: '1W' },
  }
}

function compare(): Report {
  const ranges: Array<[RangeKey, string]> = [
    ['1M', 'Past month'],
    ['3M', 'Past 3 months'],
    ['1Y', 'Past year'],
    ['ALL', 'Since you started'],
  ]
  const year = getAdvancedMetrics('1Y')
  const diff = year.portfolioReturn - year.benchmarkReturn
  return {
    intent: 'compare',
    title: 'Portfolio comparison',
    summary: `Over the past year your portfolio is ${diff >= 0 ? 'ahead of' : 'behind'} the ${BENCHMARK_NAME} by ${fmtPct(Math.abs(diff), 1).replace('%', '')} points.`,
    indicator: {
      label: diff >= 0 ? 'Ahead' : 'Behind',
      value: `${diff >= 0 ? '+' : '−'}${Math.abs(diff * 100).toFixed(1)} points`,
      tone: tone(diff),
      note: 'past year',
    },
    sections: [
      {
        title: `You and the ${BENCHMARK_NAME}`,
        head: ['You', 'Index', 'Difference'],
        rows: ranges.map(([r, label]) => {
          const m = getAdvancedMetrics(r)
          const d = m.portfolioReturn - m.benchmarkReturn
          return {
            label,
            cells: [
              pct(m.portfolioReturn),
              pct(m.benchmarkReturn),
              { value: `${d >= 0 ? '+' : '−'}${Math.abs(d * 100).toFixed(1)} pts`, tone: tone(d) },
            ],
          }
        }),
        note: 'Your return is time-weighted: it leaves out the effect of money you added, so the two compare fairly.',
      },
    ],
    cannotConfirm: 'The index is fictional. Being ahead or behind so far does not say what happens next.',
    period: `To ${fmtDate(MOCK_TODAY)}`,
    graph: { kind: 'benchmark', range: '1Y' },
  }
}

function holdings(): Report {
  const rows = [...POSITIONS].sort((a, b) => b.totalReturnPct - a.totalReturnPct)
  const up = rows.filter((p) => p.totalReturnPct >= 0.0005).length
  return {
    intent: 'holdings',
    title: 'Investment comparison',
    summary: `${up} of ${rows.length} investments are in profit. ${rows[0].def.name} has the highest return and ${rows[rows.length - 1].def.name} the lowest.`,
    sections: [
      {
        title: 'Side by side, best return first',
        head: ['Worth', 'Profit or loss', 'Return', 'Week'],
        rows: rows.map((p) => ({
          label: p.def.name,
          cells: [plain(fmtMoney(p.value)), money(p.totalReturn), pct(p.totalReturnPct), pct(getPriceChange(p.def.id, '1W'))],
        })),
        note: 'Return covers price change, sales and income since you bought. Week is price change only.',
      },
    ],
    cannotConfirm: 'A high return so far does not mean an investment will keep doing well.',
    period: `Since you bought each one, to ${fmtDate(MOCK_TODAY)}`,
    graph: { kind: 'holding', range: '1Y', id: rows[0].def.id },
  }
}

function allocation(): Report {
  const c = getConcentration()
  const table = (title: string, slices: Slice[]): ReportSection => ({
    title,
    head: ['Worth', 'Share'],
    rows: slices.map((s) => ({ label: s.label, cells: [plain(fmtMoney(s.value)), plain(fmtPct(s.weight, 0))] })),
  })
  return {
    intent: 'allocation',
    title: 'Asset allocation review',
    summary: `Your largest area is ${c.topSector.label} at ${fmtPct(c.topSector.weight, 0)}. Your three largest investments make up ${fmtPct(c.topThreeWeight, 0)}.`,
    sections: [
      table('By area', bySector()),
      table('By type', byKind()),
      table('By country', byGeography()),
      {
        title: 'How concentrated it is',
        head: ['Value'],
        rows: [
          { label: `Largest investment (${c.topHolding.def.name})`, cells: [plain(fmtPct(c.topHolding.weight, 0))] },
          { label: 'Three largest', cells: [plain(fmtPct(c.topThreeWeight, 0))] },
          { label: 'Behaves like this many equal investments', cells: [plain(c.effectiveHoldings.toFixed(1))] },
        ],
      },
    ],
    cannotConfirm: 'There is no single right mix. It depends on your goals and when you need the money.',
    period: `Investments only, without cash, on ${fmtDate(MOCK_TODAY)}`,
  }
}

function goals(): Report {
  const list = getGoals().sort((a, b) => a.yearsLeft - b.yearsLeft)
  const closest = [...list].sort((a, b) => b.progress - a.progress)[0]
  return {
    intent: 'goals',
    title: 'Goal progress report',
    summary: `${closest.def.name} is closest, at ${fmtPct(closest.progress, 0)} of its target.`,
    sections: [
      {
        title: 'Progress',
        head: ['Today', 'Target', 'Done', 'Time left'],
        rows: list.map((g) => ({
          label: g.def.name,
          cells: [
            plain(fmtMoney(g.currentValue)),
            plain(fmtMoney(g.def.targetAmount)),
            plain(fmtPct(g.progress, 0)),
            plain(`${g.yearsLeft.toFixed(1)} years`),
          ],
        })),
      },
      {
        title: 'What is left',
        head: ['Still needed', 'Spread over the time left'],
        rows: list.map((g) => {
          const left = Math.max(g.def.targetAmount - g.currentValue, 0)
          return {
            label: g.def.name,
            cells: [plain(fmtMoney(left)), plain(`${fmtMoney(left / Math.max(g.yearsLeft * 12, 1))} a month`)],
          }
        }),
        note: 'Simple division. It assumes no growth and no losses, so it is arithmetic, not a forecast or a recommendation.',
      },
    ],
    cannotConfirm: 'This cannot say whether a target will be met. That depends on future prices and what you add.',
    period: `Values on ${fmtDate(MOCK_TODAY)}`,
  }
}

function risk(): Report {
  const c = getConcentration()
  const m = getAdvancedMetrics('ALL')
  const equity = POSITIONS.filter((p) => p.def.sector !== 'Bonds').reduce((s, p) => s + p.weight, 0)
  const weak = [...POSITIONS].sort((a, b) => a.totalReturnPct - b.totalReturnPct).slice(0, 3)
  return {
    intent: 'risk',
    title: 'Risk exposure report',
    summary: `${fmtPct(equity, 0)} of your investments are in shares and equity funds, which can fall together.`,
    indicator: { label: 'Watch', value: `${fmtPct(equity, 0)} in shares`, tone: 'caution', note: 'moves with the market' },
    sections: [
      {
        title: 'Exposure',
        head: ['Value'],
        rows: [
          { label: 'Shares and equity funds', cells: [plain(fmtPct(equity, 0))] },
          { label: `Largest area (${c.topSector.label})`, cells: [plain(fmtPct(c.topSector.weight, 0))] },
          { label: `Largest investment (${c.topHolding.def.name})`, cells: [plain(fmtPct(c.topHolding.weight, 0))] },
        ],
      },
      {
        title: 'Past ups and downs',
        head: ['Value'],
        rows: [
          { label: 'Volatility, yearly', cells: [plain(fmtPct(m.volatility, 1))] },
          {
            label: `Largest fall (${fmtDateShort(m.drawdownFrom)} to ${fmtDateShort(m.drawdownTo)})`,
            cells: [{ value: fmtPct(m.maxDrawdown, 1), tone: 'down' }],
          },
        ],
        note: 'Volatility is how much daily returns swing, scaled to a year. The largest fall is from a peak to a later low.',
      },
      {
        title: 'Weakest investments',
        head: ['Profit or loss', 'Return'],
        rows: weak.map((p) => ({ label: p.def.name, cells: [money(p.totalReturn), pct(p.totalReturnPct)] })),
      },
    ],
    cannotConfirm: 'Past falls are not a limit. Larger ones are possible, and this cannot predict them.',
    period: `Since you started, to ${fmtDate(MOCK_TODAY)}`,
    graph: { kind: 'portfolio', range: 'ALL' },
  }
}

function access(): Report {
  const s = getSummary()
  const bonds = POSITIONS.filter((p) => p.def.sector === 'Bonds').reduce((a, p) => a + p.value, 0)
  const equity = s.holdingsValue - bonds
  const dd = worstEquityDrawdown()
  return {
    intent: 'access',
    title: 'Money you can reach',
    summary: `${fmtMoney(s.cash)} is in cash. Reaching the rest means selling at that day’s price.`,
    sections: [
      {
        title: 'Where it is',
        head: ['Amount', 'Share'],
        rows: [
          { label: 'Cash', cells: [plain(fmtMoney(s.cash)), plain(fmtPct(s.cash / s.totalValue, 0))] },
          { label: 'Bond fund', cells: [plain(fmtMoney(bonds)), plain(fmtPct(bonds / s.totalValue, 0))] },
          { label: 'Shares and equity funds', cells: [plain(fmtMoney(equity)), plain(fmtPct(equity / s.totalValue, 0))] },
          { label: 'Total', cells: [plain(fmtMoney(s.totalValue)), plain('100%')], total: true },
        ],
      },
      {
        title: 'If shares repeated their worst fall so far',
        head: ['Amount'],
        rows: [
          { label: `Shares and equity funds, ${fmtPct(dd, 1)}`, cells: [plain(fmtMoney(equity * (1 + dd)))] },
          { label: 'Difference', cells: [money(equity * dd)] },
        ],
        note: 'An example from this mock history, not a forecast. Larger falls are possible.',
      },
    ],
    cannotConfirm: 'Settlement time, tax and exit charges are not included.',
    period: `Values on ${fmtDate(MOCK_TODAY)}`,
  }
}

const TASKS: Record<string, () => Report> = { weekly, compare, holdings, allocation, goals, risk, access }

export const TASK_LABEL: Record<string, string> = {
  weekly: 'Generate a weekly performance report',
  compare: 'Compare portfolio performance',
  holdings: 'Compare my investments',
  allocation: 'Review asset allocation',
  goals: 'Prepare a goal progress report',
  risk: 'Analyse my risk exposure',
  access: 'Review money I can reach',
}

/** Named outputs first, then single words. An instruction to transact is always refused. */
const MATCH: Array<[string, RegExp]> = [
  ['holdings', /compar.*\b(investments|holdings|compan|stocks|funds)|each (investment|holding)/i],
  ['compare', /\b(compar|benchmark|versus|vs\b|against)/i],
  ['goals', /\b(goal|target|on track|progress)/i],
  ['access', /\b(reach|liquid|cash|access|need (the|this|my) money)/i],
  ['risk', /\b(risk|volatil|drawdown|exposure)/i],
  ['allocation', /\b(allocat|sector|diversif|mix|spread)/i],
  ['weekly', /\b(week|performance|report|summary)/i],
]

const TRANSACT = /\b(buy|sell|purchase|order|redeem|withdraw|transfer|execute|trade|switch|rebalance|invest)\b/i

function refuse(): Report {
  return {
    intent: 'refused',
    title: 'I can’t do that',
    summary: 'Tasks prepare reports from your portfolio. They never buy, sell, move money or change anything.',
    sections: [],
    period: '',
  }
}

function unknown(): Report {
  return {
    intent: 'unknown',
    title: 'I can’t prepare that one',
    summary: 'Tasks make reports, comparisons and portfolio reviews. You could pick one below, or switch to Chat to ask a question.',
    sections: [],
    period: '',
  }
}

export function runTask(text: string, id?: string): Report {
  if (id && TASKS[id]) return TASKS[id]()
  if (TRANSACT.test(text)) return refuse()
  for (const [k, re] of MATCH) if (re.test(text)) return TASKS[k]()
  return unknown()
}
