/**
 * Central mock-data source. Every company, fund, price and transaction here is
 * FICTIONAL. Nothing is live market data.
 *
 * Price paths are generated from a seeded random walk, then anchored so each
 * holding ends at its stated current price. Transactions are priced from those
 * same paths, so cost basis, history and current value always reconcile.
 */

export type HoldingKind = 'stock' | 'fund'

export type Sector =
  | 'Technology'
  | 'Banking & Finance'
  | 'Consumer'
  | 'Energy & Utilities'
  | 'Healthcare'
  | 'Broad market'
  | 'Bonds'

export type Geography = 'India' | 'Global'

export interface HoldingDef {
  id: string
  name: string
  ticker: string
  kind: HoldingKind
  sector: Sector
  geography: Geography
  /** One plain-language sentence for beginners. */
  blurb: string
  /** What could hurt it, in plain language. */
  risk: string
  /** Current mock price per share / unit, in INR. */
  price: number
  /** Annualised drift and volatility used only to generate the mock path. */
  drift: number
  vol: number
  /** Set when a fund tracks a named index. Drives the Nifty bar. */
  tracks?: 'Nifty 50'
  /** Annual fund charge, percent. Funds only. */
  expenseRatio?: number
  /** Log-return applied across the final 5 trading days, to give the demo a visible weekly move. */
  recentShock?: number
}

export type TxType = 'deposit' | 'buy' | 'sell' | 'dividend' | 'fee'

export interface Transaction {
  id: string
  date: string
  type: TxType
  holdingId?: string
  qty?: number
  price?: number
  /** Planned monthly amount, on SIP purchases only. */
  sipAmount?: number
  /** Always positive. `type` gives the direction. */
  amount: number
  note: string
}

export interface GoalDef {
  id: string
  name: string
  motivation: 'Security' | 'Aspiration' | 'Control'
  targetAmount: number
  targetDate: string
  /** Share of each holding's current value earmarked for this goal. */
  allocations: Array<{ holdingId: string; fraction: number }>
  note: string
}

export const MOCK_TODAY = '2026-11-30'
export const MOCK_TIMESTAMP_LABEL = '30 Nov 2026, market close (mock data)'

export const HOLDING_DEFS: HoldingDef[] = [
  {
    id: 'nvta',
    name: 'Navatara Software',
    ticker: 'NVTA',
    kind: 'stock',
    sector: 'Technology',
    geography: 'India',
    blurb: 'Builds and sells business software to large companies.',
    risk: 'Clients can cut tech budgets when the economy slows.',
    price: 1840,
    drift: 0.22,
    vol: 0.3,
    recentShock: -0.05,
  },
  {
    id: 'kshm',
    name: 'Kshema Bank',
    ticker: 'KSHM',
    kind: 'stock',
    sector: 'Banking & Finance',
    geography: 'India',
    blurb: 'A bank that earns from the gap between loan and deposit rates.',
    risk: 'More borrowers failing to repay, or falling interest margins.',
    price: 1420,
    drift: 0.12,
    vol: 0.22,
    recentShock: -0.025,
  },
  {
    id: 'avrn',
    name: 'Avarana Consumer',
    ticker: 'AVRN',
    kind: 'stock',
    sector: 'Consumer',
    geography: 'India',
    blurb: 'Makes everyday household products sold in shops across India.',
    risk: 'Rising raw-material costs, or shoppers trading down to cheaper brands.',
    price: 2650,
    drift: 0.1,
    vol: 0.18,
  },
  {
    id: 'prvh',
    name: 'Pravah Power',
    ticker: 'PRVH',
    kind: 'stock',
    sector: 'Energy & Utilities',
    geography: 'India',
    blurb: 'Generates and sells electricity, including renewable power.',
    risk: 'Fuel costs, tariff rules, and large project delays.',
    price: 312,
    drift: 0.15,
    vol: 0.26,
  },
  {
    id: 'snjv',
    name: 'Sanjeevani Pharma',
    ticker: 'SNJV',
    kind: 'stock',
    sector: 'Healthcare',
    geography: 'India',
    blurb: 'Develops and sells medicines in India and export markets.',
    risk: 'Regulatory action against a plant, or pricing pressure on key drugs.',
    price: 1180,
    drift: 0.14,
    vol: 0.2,
    recentShock: -0.01,
  },
  {
    id: 'bbmf',
    name: 'Nifty 50 Index Fund',
    ticker: 'NIFTY50',
    tracks: 'Nifty 50',
    kind: 'fund',
    sector: 'Broad market',
    geography: 'India',
    blurb: 'One fund that owns small parts of the 50 large Indian companies in the Nifty 50.',
    risk: 'It falls when the overall market falls; it cannot avoid a broad decline.',
    price: 215,
    drift: 0.11,
    vol: 0.15,
    expenseRatio: 0.2,
  },
  {
    id: 'glbx',
    name: 'Global Tech Index Fund',
    ticker: 'GLBX',
    kind: 'fund',
    sector: 'Technology',
    geography: 'Global',
    blurb: 'A fund holding many overseas technology companies.',
    risk: 'Tech valuations can drop sharply, and currency moves can add or remove value.',
    price: 98,
    drift: 0.18,
    vol: 0.24,
    recentShock: -0.04,
    expenseRatio: 0.45,
  },
  {
    id: 'sbnd',
    name: 'Stable Income Bond Fund',
    ticker: 'SBND',
    kind: 'fund',
    sector: 'Bonds',
    geography: 'India',
    blurb: 'Lends money to governments and companies and passes on the interest.',
    risk: 'Value can dip when interest rates rise, or if a borrower defaults.',
    price: 58,
    drift: 0.07,
    vol: 0.04,
    expenseRatio: 0.3,
  },
]

export const GOAL_DEFS: GoalDef[] = [
  {
    id: 'home',
    name: 'Home down payment',
    motivation: 'Security',
    targetAmount: 450000,
    targetDate: '2031-06-30',
    allocations: [
      { holdingId: 'bbmf', fraction: 0.5 },
      { holdingId: 'sbnd', fraction: 1 },
      { holdingId: 'kshm', fraction: 0.5 },
    ],
    note: 'Needed in about 4.5 years, so it leans on steadier holdings.',
  },
  {
    id: 'wealth',
    name: 'Long-term wealth',
    motivation: 'Aspiration',
    targetAmount: 1000000,
    targetDate: '2036-12-31',
    allocations: [
      { holdingId: 'nvta', fraction: 1 },
      { holdingId: 'glbx', fraction: 1 },
      { holdingId: 'snjv', fraction: 1 },
      { holdingId: 'avrn', fraction: 0.5 },
    ],
    note: 'A 10-year horizon, so short-term swings matter less here.',
  },
  {
    id: 'family',
    name: 'Family safety net',
    motivation: 'Security',
    targetAmount: 300000,
    targetDate: '2029-12-31',
    allocations: [
      { holdingId: 'prvh', fraction: 1 },
      { holdingId: 'avrn', fraction: 0.5 },
      { holdingId: 'bbmf', fraction: 0.5 },
      { holdingId: 'kshm', fraction: 0.5 },
    ],
    note: 'Not a substitute for emergency savings kept in cash.',
  },
]

/* ------------------------------------------------------------------ */
/* Deterministic generation                                            */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-9)
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function hashString(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Weekdays between two ISO dates, inclusive. */
function tradingDays(from: string, to: string): string[] {
  const out: string[] = []
  const d = new Date(from + 'T00:00:00Z')
  const end = new Date(to + 'T00:00:00Z')
  while (d <= end) {
    const day = d.getUTCDay()
    if (day !== 0 && day !== 6) out.push(d.toISOString().slice(0, 10))
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return out
}

export const HISTORY_START = '2025-09-01'
/** Prices go back further than the portfolio, so a 5-year graph has something to show. */
export const PRICE_START = '2021-11-29'
const EARLIER = tradingDays(PRICE_START, '2025-08-31')
const RECENT = tradingDays(HISTORY_START, MOCK_TODAY)
export const DATES: string[] = [...EARLIER, ...RECENT]
const DAYS_PER_YEAR = 252

function pricePath(def: HoldingDef): number[] {
  const rand = mulberry32(hashString(def.id))
  const mu = def.drift / DAYS_PER_YEAR
  const sigma = def.vol / Math.sqrt(DAYS_PER_YEAR)
  const logs: number[] = [0]
  for (let i = 1; i < RECENT.length; i++) {
    logs.push(logs[i - 1] + mu - 0.5 * sigma * sigma + sigma * gaussian(rand))
  }
  // Optional mock dip/rise over the final 5 trading days (see HoldingDef.recentShock).
  const shock = def.recentShock ?? 0
  for (let i = logs.length - 5; i < logs.length; i++) {
    logs[i] += (shock * (i - (logs.length - 6))) / 5
  }
  const last = logs[logs.length - 1]
  // Walk backwards with its own seed: the recent path, and so every total, stays the same.
  const randBack = mulberry32(hashString(def.id + ':earlier'))
  const back: number[] = []
  let cur = logs[0]
  for (let i = 0; i < EARLIER.length; i++) {
    cur -= mu - 0.5 * sigma * sigma + sigma * gaussian(randBack)
    back.push(cur)
  }
  // Anchor so the final price equals the stated current price.
  return [...back.reverse(), ...logs].map((l) => round2(def.price * Math.exp(l - last)))
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}

export const PRICES: Record<string, number[]> = Object.fromEntries(
  HOLDING_DEFS.map((d) => [d.id, pricePath(d)]),
)

export const BENCHMARK_NAME = 'Mock Bharat 500 Index'
export const BENCHMARK: number[] = (() => {
  const def = { id: 'bench', drift: 0.115, vol: 0.14, price: 100 } as HoldingDef
  return pricePath(def)
})()

/* ------------------------------------------------------------------ */
/* Transactions                                                        */
/* ------------------------------------------------------------------ */

function dateIndex(date: string): number {
  const i = DATES.findIndex((d) => d >= date)
  return i === -1 ? DATES.length - 1 : i
}

function priceOn(holdingId: string, date: string) {
  return PRICES[holdingId][dateIndex(date)]
}

function monthlyFirstDays(from: string, to: string): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const d of DATES) {
    const ym = d.slice(0, 7)
    if (d >= from && d <= to && !seen.has(ym)) {
      seen.add(ym)
      out.push(d)
    }
  }
  return out
}

const rawTx: Array<Omit<Transaction, 'id'>> = []

function buy(holdingId: string, date: string, qty: number, note: string, sipAmount?: number) {
  const def = HOLDING_DEFS.find((h) => h.id === holdingId)!
  const d = DATES[dateIndex(date)]
  const price = priceOn(holdingId, d)
  const value = round2(qty * price)
  const fee = def.kind === 'stock' ? round2(Math.max(value * 0.001, 20)) : 0
  rawTx.push({
    date: d,
    type: 'deposit',
    amount: round2(value + fee),
    note: 'Money added to fund a purchase',
  })
  rawTx.push({ date: d, type: 'buy', holdingId, qty, price, amount: value, note, sipAmount })
  if (fee > 0) {
    rawTx.push({ date: d, type: 'fee', holdingId, amount: fee, note: 'Brokerage on purchase' })
  }
}

function sell(holdingId: string, date: string, qty: number, note: string) {
  const def = HOLDING_DEFS.find((h) => h.id === holdingId)!
  const d = DATES[dateIndex(date)]
  const price = priceOn(holdingId, d)
  const value = round2(qty * price)
  rawTx.push({ date: d, type: 'sell', holdingId, qty, price, amount: value, note })
  if (def.kind === 'stock') {
    rawTx.push({
      date: d,
      type: 'fee',
      holdingId,
      amount: round2(Math.max(value * 0.001, 20)),
      note: 'Brokerage on sale',
    })
  }
}

// One-off purchases.
buy('nvta', '2025-09-03', 40, 'First purchase')
buy('nvta', '2026-02-10', 20, 'Added to position')
buy('kshm', '2025-09-03', 50, 'First purchase')
buy('kshm', '2026-04-15', 30, 'Added to position')
buy('avrn', '2025-10-06', 15, 'First purchase')
buy('avrn', '2026-06-01', 10, 'Added to position')
buy('prvh', '2025-11-03', 200, 'First purchase')
buy('snjv', '2026-01-12', 30, 'First purchase')
buy('snjv', '2026-08-03', 20, 'Added to position')
buy('sbnd', '2025-09-03', 1000, 'Lump sum into bond fund')

// Monthly SIPs: a fixed rupee amount buys whole units at that day's price.
for (const d of monthlyFirstDays('2025-09-01', MOCK_TODAY)) {
  buy('bbmf', d, Math.floor(5000 / priceOn('bbmf', d)), 'Monthly SIP of about ₹5,000', 5000)
}
for (const d of monthlyFirstDays('2026-01-01', MOCK_TODAY)) {
  buy('glbx', d, Math.floor(3000 / priceOn('glbx', d)), 'Monthly SIP of about ₹3,000', 3000)
}

// Sales (realised gains or losses).
sell('kshm', '2026-09-15', 10, 'Sold part of position')
sell('prvh', '2026-10-01', 60, 'Sold part of position')

// Income: dividends and fund interest distributions.
function qtyHeldOn(holdingId: string, date: string) {
  let q = 0
  for (const t of rawTx) {
    if (t.holdingId === holdingId && t.date <= date) {
      if (t.type === 'buy') q += t.qty ?? 0
      if (t.type === 'sell') q -= t.qty ?? 0
    }
  }
  return q
}
function dividend(holdingId: string, date: string, perUnit: number, note: string) {
  const d = DATES[dateIndex(date)]
  const q = qtyHeldOn(holdingId, d)
  rawTx.push({ date: d, type: 'dividend', holdingId, qty: q, price: perUnit, amount: round2(q * perUnit), note })
}
dividend('nvta', '2026-03-05', 12, 'Dividend of ₹12 per share')
dividend('kshm', '2026-06-20', 8, 'Dividend of ₹8 per share')
dividend('avrn', '2026-07-15', 22, 'Dividend of ₹22 per share')
for (const d of ['2025-12-15', '2026-03-16', '2026-06-15', '2026-09-15']) {
  dividend('sbnd', d, 1.1, 'Interest payout of ₹1.10 per unit')
}

rawTx.push({ date: '2026-04-01', type: 'fee', amount: 295, note: 'Annual account fee' })

const TYPE_ORDER: Record<TxType, number> = { deposit: 0, buy: 1, sell: 2, dividend: 3, fee: 4 }
export const TRANSACTIONS: Transaction[] = rawTx
  .map((t) => ({ ...t }))
  .sort((a, b) => a.date.localeCompare(b.date) || TYPE_ORDER[a.type] - TYPE_ORDER[b.type])
  .map((t, i) => ({ ...t, id: `tx${String(i + 1).padStart(3, '0')}` }))
