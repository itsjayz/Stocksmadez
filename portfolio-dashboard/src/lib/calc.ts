import {
  BENCHMARK,
  DATES,
  GOAL_DEFS,
  HOLDING_DEFS,
  PRICES,
  TRANSACTIONS,
  type GoalDef,
  type HoldingDef,
  type Sector,
} from '@/data/mock'

/* ------------------------------------------------------------------ */
/* Daily ledger: built once from transactions + generated prices        */
/* ------------------------------------------------------------------ */

const N = DATES.length
const LAST = N - 1

interface Ledger {
  /** Market value of each holding at each day's close. */
  value: Record<string, number[]>
  /** Money spent on buys minus money from sells, per holding per day. */
  netBuy: Record<string, number[]>
  cash: number[]
  deposits: number[]
  dividends: number[]
  fees: number[]
  holdingsValue: number[]
  total: number[]
}

function buildLedger(): Ledger {
  const qty: Record<string, number> = {}
  const value: Record<string, number[]> = {}
  const netBuy: Record<string, number[]> = {}
  for (const h of HOLDING_DEFS) {
    qty[h.id] = 0
    value[h.id] = new Array(N).fill(0)
    netBuy[h.id] = new Array(N).fill(0)
  }
  const cash = new Array(N).fill(0)
  const deposits = new Array(N).fill(0)
  const dividends = new Array(N).fill(0)
  const fees = new Array(N).fill(0)
  const holdingsValue = new Array(N).fill(0)
  const total = new Array(N).fill(0)

  const byDate = new Map<string, typeof TRANSACTIONS>()
  for (const t of TRANSACTIONS) {
    const list = byDate.get(t.date) ?? []
    list.push(t)
    byDate.set(t.date, list)
  }

  let c = 0
  for (let i = 0; i < N; i++) {
    for (const t of byDate.get(DATES[i]) ?? []) {
      switch (t.type) {
        case 'deposit':
          c += t.amount
          deposits[i] += t.amount
          break
        case 'buy':
          qty[t.holdingId!] += t.qty!
          c -= t.amount
          netBuy[t.holdingId!][i] += t.amount
          break
        case 'sell':
          qty[t.holdingId!] -= t.qty!
          c += t.amount
          netBuy[t.holdingId!][i] -= t.amount
          break
        case 'dividend':
          c += t.amount
          dividends[i] += t.amount
          break
        case 'fee':
          c -= t.amount
          fees[i] += t.amount
          break
      }
    }
    cash[i] = c
    let hv = 0
    for (const h of HOLDING_DEFS) {
      const v = qty[h.id] * PRICES[h.id][i]
      value[h.id][i] = v
      hv += v
    }
    holdingsValue[i] = hv
    total[i] = hv + c
  }
  return { value, netBuy, cash, deposits, dividends, fees, holdingsValue, total }
}

const L = buildLedger()

/** First day on which the portfolio has any value. */
const FIRST = L.total.findIndex((v) => v > 0)

/* ------------------------------------------------------------------ */
/* Positions                                                           */
/* ------------------------------------------------------------------ */

export interface Position {
  def: HoldingDef
  qty: number
  avgCost: number
  costBasis: number
  price: number
  value: number
  unrealised: number
  unrealisedPct: number
  realised: number
  income: number
  /** Total return from this holding: unrealised + realised + income. */
  totalReturn: number
  /** totalReturn relative to everything ever spent buying this holding. */
  totalReturnPct: number
  dayChange: number
  dayChangePct: number
  weight: number
}

function buildPositions(): Position[] {
  const out: Position[] = []
  for (const def of HOLDING_DEFS) {
    let qty = 0
    let cost = 0
    let realised = 0
    let income = 0
    let bought = 0
    for (const t of TRANSACTIONS) {
      if (t.holdingId !== def.id) continue
      if (t.type === 'buy') {
        qty += t.qty!
        cost += t.amount
        bought += t.amount
      } else if (t.type === 'sell') {
        const avg = cost / qty
        realised += t.amount - avg * t.qty!
        cost -= avg * t.qty!
        qty -= t.qty!
      } else if (t.type === 'dividend') {
        income += t.amount
      }
    }
    const price = PRICES[def.id][LAST]
    const prev = PRICES[def.id][LAST - 1]
    const value = qty * price
    out.push({
      def,
      qty,
      avgCost: qty ? cost / qty : 0,
      costBasis: cost,
      price,
      value,
      unrealised: value - cost,
      unrealisedPct: cost ? (value - cost) / cost : 0,
      realised,
      income,
      totalReturn: value - cost + realised + income,
      totalReturnPct: bought ? (value - cost + realised + income) / bought : 0,
      dayChange: qty * (price - prev),
      dayChangePct: price / prev - 1,
      weight: 0,
    })
  }
  const hv = out.reduce((s, p) => s + p.value, 0)
  for (const p of out) p.weight = p.value / hv
  return out
}

export const POSITIONS: Position[] = buildPositions()

/* ------------------------------------------------------------------ */
/* Summary                                                             */
/* ------------------------------------------------------------------ */

export interface Summary {
  totalValue: number
  holdingsValue: number
  cash: number
  contributed: number
  gain: number
  gainPct: number
  unrealised: number
  realised: number
  dividends: number
  fees: number
  dayChange: number
  dayChangePct: number
}

export function getSummary(): Summary {
  const holdingsValue = L.holdingsValue[LAST]
  const cash = L.cash[LAST]
  const totalValue = L.total[LAST]
  const contributed = L.deposits.reduce((s, v) => s + v, 0)
  const unrealised = POSITIONS.reduce((s, p) => s + p.unrealised, 0)
  const realised = POSITIONS.reduce((s, p) => s + p.realised, 0)
  const dividends = L.dividends.reduce((s, v) => s + v, 0)
  const fees = L.fees.reduce((s, v) => s + v, 0)
  const dayChange = L.total[LAST] - L.total[LAST - 1] - L.deposits[LAST]
  return {
    totalValue,
    holdingsValue,
    cash,
    contributed,
    gain: totalValue - contributed,
    gainPct: (totalValue - contributed) / contributed,
    unrealised,
    realised,
    dividends,
    fees,
    dayChange,
    dayChangePct: dayChange / L.total[LAST - 1],
  }
}

/** Gain = unrealised + realised + dividends - fees. Returns the difference (should be ~0). */
export function reconciliationError(): number {
  const s = getSummary()
  return s.gain - (s.unrealised + s.realised + s.dividends - s.fees)
}

/* ------------------------------------------------------------------ */
/* Ranges, performance and per-holding contributions                   */
/* ------------------------------------------------------------------ */

export type RangeKey = '1D' | '1W' | '1M' | '3M' | '1Y' | '5Y' | 'ALL'

export const RANGE_LABEL: Record<RangeKey, string> = {
  '1D': 'last trading day',
  '1W': 'past week',
  '1M': 'past month',
  '3M': 'past 3 months',
  '1Y': 'past year',
  '5Y': 'past 5 years',
  ALL: 'since you started',
}

function startIndex(range: RangeKey): number {
  switch (range) {
    case '1D':
      return LAST - 1
    case '1W':
      return LAST - 5
    case '1M':
      return LAST - 21
    case '3M':
      return LAST - 63
    case '1Y':
      return LAST - 252
    case '5Y':
      return Math.max(LAST - 1260, 0)
    case 'ALL':
      return FIRST - 1
  }
}

const valAt = (arr: number[], i: number) => (i < 0 ? 0 : arr[i])

export interface Contribution {
  def: HoldingDef
  amount: number
}

export interface PeriodChange {
  range: RangeKey
  startDate: string
  endDate: string
  startValue: number
  endValue: number
  /** Money added during the period. Not performance. */
  contributed: number
  /** Value change after removing money added: what the market did. */
  marketChange: number
  /** marketChange relative to starting value plus money added. */
  pct: number
  byHolding: Contribution[]
  bySector: Array<{ sector: Sector; amount: number }>
  income: number
  fees: number
}

export function getPeriodChange(range: RangeKey): PeriodChange {
  const s = startIndex(range)
  const e = LAST
  const startValue = valAt(L.total, s)
  const endValue = L.total[e]
  let contributed = 0
  let income = 0
  let fees = 0
  for (let i = s + 1; i <= e; i++) {
    contributed += L.deposits[i]
    income += L.dividends[i]
    fees += L.fees[i]
  }
  const byHolding: Contribution[] = HOLDING_DEFS.map((def) => {
    let flows = 0
    for (let i = s + 1; i <= e; i++) flows += L.netBuy[def.id][i]
    return { def, amount: L.value[def.id][e] - valAt(L.value[def.id], s) - flows }
  })
  const sectorMap = new Map<Sector, number>()
  for (const c of byHolding) {
    sectorMap.set(c.def.sector, (sectorMap.get(c.def.sector) ?? 0) + c.amount)
  }
  const bySector = [...sectorMap.entries()]
    .map(([sector, amount]) => ({ sector, amount }))
    .sort((a, b) => a.amount - b.amount)
  const marketChange = endValue - startValue - contributed
  return {
    range,
    startDate: DATES[Math.max(s, 0)],
    endDate: DATES[e],
    startValue,
    endValue,
    contributed,
    marketChange,
    pct: marketChange / (startValue + contributed || 1),
    byHolding: byHolding.sort((a, b) => a.amount - b.amount),
    bySector,
    income,
    fees,
  }
}

/** Price path of one holding over a range, for sparklines. */
export function getHoldingSeries(id: string, range: RangeKey): number[] {
  const s = Math.max(range === "ALL" ? FIRST : startIndex(range), 0)
  return PRICES[id].slice(s)
}

/** Price change of one holding over a range (ignores when you bought). */
export function getPriceChange(id: string, range: RangeKey): number {
  const s = Math.max(range === "ALL" ? FIRST : startIndex(range), 0)
  return PRICES[id][LAST] / PRICES[id][s] - 1
}

/** Unit price of a holding beside the average price paid for it. */
export function getHoldingPoints(id: string, range: RangeKey) {
  const prices = getHoldingSeries(id, range)
  const from = N - prices.length
  const cost = POSITIONS.find((p) => p.def.id === id)!.avgCost
  return prices.map((price, i) => ({ date: DATES[from + i], price, cost }))
}

export function firstBought(id: string): string {
  return TRANSACTIONS.find((t) => t.holdingId === id && t.type === 'buy')!.date
}

/** Profit or loss day by day: value minus money put in. */
export function getProfitSeries(range: RangeKey) {
  return getValueSeries(range).map((p) => ({ date: p.date, profit: p.value - p.contributed }))
}

export interface SeriesPoint {
  date: string
  value: number
  /** Cumulative cash contributed up to this day. */
  contributed: number
}

export function getValueSeries(range: RangeKey): SeriesPoint[] {
  const from = Math.max(range === 'ALL' ? FIRST : startIndex(range), 0)
  const out: SeriesPoint[] = []
  let contributed = 0
  for (let i = 0; i <= LAST; i++) {
    contributed += L.deposits[i]
    if (i >= from) out.push({ date: DATES[i], value: L.total[i], contributed })
  }
  return out
}

/* ------------------------------------------------------------------ */
/* Time-weighted index and advanced metrics                            */
/* ------------------------------------------------------------------ */

/** Growth of 100, ignoring when money was added. Starts at 100 on FIRST. */
const TWR: number[] = (() => {
  const idx = new Array(N).fill(NaN)
  idx[FIRST] = 100
  for (let i = FIRST + 1; i < N; i++) {
    idx[i] = idx[i - 1] * ((L.total[i] - L.deposits[i]) / L.total[i - 1])
  }
  return idx
})()

export interface IndexPoint {
  date: string
  portfolio: number
  benchmark: number
}

/** Portfolio (time-weighted) and benchmark, both rebased to 100 at the range start. */
export function getIndexSeries(range: RangeKey): IndexPoint[] {
  const from = Math.max(range === 'ALL' ? FIRST : startIndex(range), FIRST)
  const out: IndexPoint[] = []
  for (let i = from; i <= LAST; i++) {
    out.push({
      date: DATES[i],
      portfolio: (TWR[i] / TWR[from]) * 100,
      benchmark: (BENCHMARK[i] / BENCHMARK[from]) * 100,
    })
  }
  return out
}

export interface AdvancedMetrics {
  range: RangeKey
  days: number
  portfolioReturn: number
  benchmarkReturn: number
  /** Annualised from the period return. Only meaningful over long periods. */
  cagr: number
  volatility: number
  maxDrawdown: number
  drawdownFrom: string
  drawdownTo: string
}

export function getAdvancedMetrics(range: RangeKey): AdvancedMetrics {
  const series = getIndexSeries(range)
  const first = series[0]
  const last = series[series.length - 1]
  const portfolioReturn = last.portfolio / first.portfolio - 1
  const benchmarkReturn = last.benchmark / first.benchmark - 1
  const days =
    (new Date(last.date).getTime() - new Date(first.date).getTime()) / 86400000
  const cagr = days > 0 ? Math.pow(1 + portfolioReturn, 365 / days) - 1 : 0

  const rets: number[] = []
  for (let i = 1; i < series.length; i++) {
    rets.push(series[i].portfolio / series[i - 1].portfolio - 1)
  }
  const mean = rets.reduce((s, r) => s + r, 0) / (rets.length || 1)
  const variance =
    rets.reduce((s, r) => s + (r - mean) ** 2, 0) / Math.max(rets.length - 1, 1)
  const volatility = Math.sqrt(variance) * Math.sqrt(252)

  let peak = series[0].portfolio
  let peakDate = series[0].date
  let maxDd = 0
  let ddFrom = peakDate
  let ddTo = peakDate
  for (const p of series) {
    if (p.portfolio > peak) {
      peak = p.portfolio
      peakDate = p.date
    }
    const dd = p.portfolio / peak - 1
    if (dd < maxDd) {
      maxDd = dd
      ddFrom = peakDate
      ddTo = p.date
    }
  }
  return {
    range,
    days,
    portfolioReturn,
    benchmarkReturn,
    cagr,
    volatility,
    maxDrawdown: maxDd,
    drawdownFrom: ddFrom,
    drawdownTo: ddTo,
  }
}

/* ------------------------------------------------------------------ */
/* Allocation, concentration, goals                                    */
/* ------------------------------------------------------------------ */

export interface Slice {
  label: string
  value: number
  weight: number
}

function groupBy(keyFn: (p: Position) => string): Slice[] {
  const map = new Map<string, number>()
  for (const p of POSITIONS) map.set(keyFn(p), (map.get(keyFn(p)) ?? 0) + p.value)
  const total = [...map.values()].reduce((s, v) => s + v, 0)
  return [...map.entries()]
    .map(([label, value]) => ({ label, value, weight: value / total }))
    .sort((a, b) => b.value - a.value)
}

export const bySector = () => groupBy((p) => p.def.sector)
export const byGeography = () => groupBy((p) => p.def.geography)
export const byKind = () =>
  groupBy((p) => (p.def.sector === 'Bonds' ? 'Bonds' : 'Shares & equity funds'))

export interface Concentration {
  topHolding: Position
  topSector: Slice
  topThreeWeight: number
  /** Herfindahl index of holding weights, 0-1. Higher = more concentrated. */
  hhi: number
  /** Number of equally sized holdings that would give the same concentration. */
  effectiveHoldings: number
}

export function getConcentration(): Concentration {
  const sorted = [...POSITIONS].sort((a, b) => b.value - a.value)
  const hhi = POSITIONS.reduce((s, p) => s + p.weight ** 2, 0)
  return {
    topHolding: sorted[0],
    topSector: bySector()[0],
    topThreeWeight: sorted.slice(0, 3).reduce((s, p) => s + p.weight, 0),
    hhi,
    effectiveHoldings: 1 / hhi,
  }
}

export interface GoalProgress {
  def: GoalDef
  currentValue: number
  progress: number
  yearsLeft: number
}

export function getGoals(): GoalProgress[] {
  return GOAL_DEFS.map((def) => {
    const currentValue = def.allocations.reduce((s, a) => {
      const p = POSITIONS.find((x) => x.def.id === a.holdingId)!
      return s + p.value * a.fraction
    }, 0)
    const yearsLeft =
      (new Date(def.targetDate).getTime() - new Date(DATES[LAST]).getTime()) /
      (365.25 * 86400000)
    return { def, currentValue, progress: currentValue / def.targetAmount, yearsLeft }
  })
}

/* ------------------------------------------------------------------ */
/* SIPs and Nifty: empty when the user has not invested in them         */
/* ------------------------------------------------------------------ */

export interface Sip {
  def: HoldingDef
  /** Planned amount per month. Actual purchases are whole units, so slightly less. */
  monthly: number
  instalments: number
  invested: number
  value: number
  gain: number
  gainPct: number
  nextDate: string
}

function firstWeekdayOfNextMonth(iso: string) {
  const d = new Date(iso + 'T00:00:00Z')
  const n = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))
  while (n.getUTCDay() === 0 || n.getUTCDay() === 6) n.setUTCDate(n.getUTCDate() + 1)
  return n.toISOString().slice(0, 10)
}

export function getSips(): Sip[] {
  return HOLDING_DEFS.flatMap((def) => {
    const buys = TRANSACTIONS.filter((t) => t.holdingId === def.id && t.sipAmount)
    if (buys.length === 0) return []
    const units = buys.reduce((s, t) => s + t.qty!, 0)
    const invested = buys.reduce((s, t) => s + t.amount, 0)
    const value = units * PRICES[def.id][LAST]
    const last = buys[buys.length - 1]
    return [
      {
        def,
        monthly: last.sipAmount!,
        instalments: buys.length,
        invested,
        value,
        gain: value - invested,
        gainPct: value / invested - 1,
        nextDate: firstWeekdayOfNextMonth(last.date),
      },
    ]
  })
}

/** The user's Nifty 50 holding, or undefined if they have none. */
export function getNifty(): Position | undefined {
  return POSITIONS.find((p) => p.def.tracks === 'Nifty 50' && p.qty > 0)
}

/* ------------------------------------------------------------------ */
/* Liquidity helpers                                                   */
/* ------------------------------------------------------------------ */

/** Worst peak-to-trough fall in the generated history for the equity-type holdings. */
export function worstEquityDrawdown(): number {
  const eq = POSITIONS.filter((p) => p.def.sector !== 'Bonds')
  let worst = 0
  let peak = 0
  for (let i = FIRST; i <= LAST; i++) {
    const v = eq.reduce((s, p) => s + L.value[p.def.id][i], 0)
    if (v > peak) peak = v
    if (peak > 0) worst = Math.min(worst, v / peak - 1)
  }
  return worst
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

const inr0 = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const inr2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtMoney = (n: number, decimals = 0) =>
  `${n < 0 ? '−' : ''}₹${(decimals ? inr2 : inr0).format(Math.abs(n))}`

export const fmtSigned = (n: number, decimals = 0) =>
  `${n < 0 ? '−' : '+'}₹${(decimals ? inr2 : inr0).format(Math.abs(n))}`

/** Percentages never show a sign on a value that rounds to zero. */
const pctParts = (n: number, digits: number) => {
  const body = Math.abs(n * 100).toFixed(digits)
  return { body, zero: Number(body) === 0 }
}

export const fmtPct = (n: number, digits = 1) => {
  const { body, zero } = pctParts(n, digits)
  return `${n < 0 && !zero ? "−" : ""}${body}%`
}

export const fmtSignedPct = (n: number, digits = 1) => {
  const { body, zero } = pctParts(n, digits)
  return `${zero ? "" : n < 0 ? "−" : "+"}${body}%`
}

export const fmtDate = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

export const fmtDateShort = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })

export const LAST_DATE = DATES[LAST]
