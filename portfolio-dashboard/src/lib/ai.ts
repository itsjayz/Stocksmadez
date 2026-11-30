import {
  POSITIONS,
  bySector,
  fmtDateShort,
  fmtMoney,
  fmtPct,
  fmtSigned,
  fmtSignedPct,
  getAdvancedMetrics,
  getConcentration,
  getGoals,
  getNifty,
  getPriceChange,
  getSips,
  getPeriodChange,
  getSummary,
  worstEquityDrawdown,
  type RangeKey,
} from '@/lib/calc'

/**
 * Deterministic, data-grounded "AI". There is no language model here: each
 * intent computes its figures from the same mock dataset the dashboard uses.
 */

/** up = profit or rise, down = loss or fall, caution = something to watch. */
export type Tone = 'up' | 'down' | 'flat' | 'caution'

/** A label with a figure. The tone adds an arrow and a colour. */
export interface Line {
  label: string
  value: string
  tone?: Tone
}

export interface AIAnswer {
  intent: string
  headline: string
  /** The one signal shown above the answer. */
  indicator?: Line & { note?: string }
  bullets: Array<string | Line>
  meaning?: string
  cannotConfirm?: string
  /** The numbers and period the answer used. */
  figures: Line[]
  /** A graph the user can open under the answer. */
  graph?: { kind: 'portfolio' | 'profit' | 'holding' | 'benchmark'; range: RangeKey; id?: string }
  period: string
}

export interface Suggestion {
  id: string
  label: string
}

export const LOSS_QUESTION = "I'm in loss. What should I know?"

const toneOf = (n: number): Tone => (n > 0 ? 'up' : n < 0 ? 'down' : 'flat')
const pctTone = (n: number): Tone => (Math.abs(n) < 0.0005 ? 'flat' : toneOf(n))
const money = (label: string, n: number): Line => ({ label, value: fmtSigned(n), tone: toneOf(n) })
const percent = (label: string, n: number): Line => ({ label, value: fmtSignedPct(n), tone: pctTone(n) })
const profitOrLoss = (n: number, pct: number, note: string) => ({
  label: n >= 0 ? 'Profit' : 'Loss',
  value: `${fmtSigned(n)} (${fmtSignedPct(pct)})`,
  tone: toneOf(n),
  note,
})
const paperLabel = (n: number) => (n >= 0 ? 'Profit on paper' : 'Loss on paper')

export const SUGGESTIONS: Suggestion[] = [
  // Offered only when the portfolio is below what was put in.
  ...(getSummary().gain < 0 ? [{ id: 'loss', label: LOSS_QUESTION }] : []),
  { id: 'beginner', label: 'Explain my portfolio' },
  { id: 'drop', label: 'Why did my portfolio drop?' },
  // Offered only when the user actually holds these.
  ...(getSips().length > 0 ? [{ id: 'sip', label: 'How are my SIPs doing?' }] : []),
  ...(getNifty() ? [{ id: 'nifty', label: 'How is my Nifty fund doing?' }] : []),
  { id: 'best', label: 'Which holding contributes most to my returns?' },
  { id: 'goals', label: 'Am I on track for my goals?' },
  { id: 'owned', label: 'What businesses do I own?' },
  { id: 'sector', label: 'How diversified am I?' },
  { id: 'earned', label: 'How much have I actually earned?' },
  { id: 'risk', label: 'What is my biggest risk?' },
  { id: 'liquidity', label: 'What happens if I need this money next year?' },
]

function beginner(): AIAnswer {
  const s = getSummary()
  const owned = POSITIONS.filter((p) => p.def.kind === 'stock').length
  const funds = POSITIONS.filter((p) => p.def.kind === 'fund').length
  const top = [...POSITIONS].sort((a, b) => b.value - a.value)[0]
  return {
    intent: 'beginner',
    graph: { kind: 'portfolio', range: 'ALL' },
    indicator: profitOrLoss(s.gain, s.gainPct, 'since you started'),
    headline: `You own small parts of many businesses, worth ${fmtMoney(s.totalValue)} today.`,
    bullets: [
      `You have put in ${fmtMoney(s.contributed)} of your own money in total.`,
      `That is now worth ${fmtMoney(s.totalValue)}, a ${s.gain >= 0 ? 'profit' : 'loss'} of ${fmtMoney(Math.abs(s.gain))} (${fmtSignedPct(s.gainPct)}).`,
      `It is spread across ${owned} individual companies and ${funds} funds. A fund is a basket that holds many companies or loans for you.`,
      `Your largest holding is ${top.def.name} (${fmtPct(top.weight, 0)} of your investments). ${top.def.blurb}`,
    ],
    meaning:
      s.gain >= 0
        ? 'Most of a profit like this is on paper. It can still change until you sell.'
        : 'You are below what you put in. Part of that is on paper, so it can still change, in either direction, until you sell.',
    cannotConfirm: 'Nobody can say whether these values will rise or fall from here.',
    figures: [
      { label: 'Contributed', value: fmtMoney(s.contributed) },
      { label: 'Current value', value: fmtMoney(s.totalValue) },
      money(s.gain >= 0 ? 'Profit' : 'Loss', s.gain),
    ],
    period: 'Since you started investing, to 30 Nov 2026',
  }
}

function drop(range: RangeKey = '1W'): AIAnswer {
  const p = getPeriodChange(range)
  const today = range === '1D'
  const when = today ? 'on the last trading day' : 'over the past week'
  const down = p.marketChange < 0
  const sectors = [...p.bySector].sort((a, b) => (down ? a.amount - b.amount : b.amount - a.amount))
  const holds = [...p.byHolding].sort((a, b) => (down ? a.amount - b.amount : b.amount - a.amount))
  const lead = sectors[0]
  return {
    intent: 'drop',
    graph: { kind: 'portfolio', range: '1W' },
    indicator: {
      label: down ? 'Down' : 'Up',
      value: `${fmtSigned(p.marketChange)} (${fmtSignedPct(p.pct, 2)})`,
      tone: toneOf(p.marketChange),
      note: today ? 'last trading day' : 'past week',
    },
    headline: down
      ? `Your portfolio fell by ${fmtMoney(Math.abs(p.marketChange))} (${fmtPct(Math.abs(p.pct), 2)}) ${when}.`
      : `Your portfolio did not drop ${when}. It rose by ${fmtMoney(p.marketChange)} (${fmtPct(p.pct, 2)}).`,
    bullets: [
      ...sectors
        .filter((s) => (down ? s.amount < 0 : s.amount > 0))
        .slice(0, 3)
        .map((s) => money(s.sector, s.amount)),
      money(`Biggest mover: ${holds[0].def.name}`, holds[0].amount),
      `You did not sell anything in this period, so this is a change on paper, not a locked-in ${down ? 'loss' : 'gain'}.`,
    ],
    meaning: `${lead.sector} had the largest effect on this movement.`,
    cannotConfirm:
      'The mock data has no news or company events, so it cannot establish why these prices moved. Any explanation would be a guess.',
    figures: [
      { label: today ? 'Day before' : 'Start of week', value: fmtMoney(p.startValue) },
      { label: 'Now', value: fmtMoney(p.endValue) },
      { label: 'Money you added', value: fmtMoney(p.contributed) },
      money('Market change', p.marketChange),
    ],
    period: `${fmtDateShort(p.startDate)} to ${fmtDateShort(p.endDate)} (${today ? 'last trading day' : 'last 5 trading days'})`,
  }
}

function best(): AIAnswer {
  const sorted = [...POSITIONS].sort((a, b) => b.totalReturn - a.totalReturn)
  const total = POSITIONS.reduce((s, p) => s + p.totalReturn, 0)
  // Shares are of the gains only: a share of a negative total means nothing.
  const gains = POSITIONS.reduce((s, p) => s + Math.max(p.totalReturn, 0), 0)
  const top = sorted[0]
  const worst = sorted[sorted.length - 1]
  const any = top.totalReturn > 0
  return {
    intent: 'best',
    graph: { kind: 'holding', range: '1Y', id: top.def.id },
    indicator: { ...money(top.def.name, top.totalReturn), note: any ? 'top contributor' : 'smallest loss' },
    headline: any
      ? `${top.def.name} has contributed the most, ${fmtMoney(top.totalReturn)} so far.`
      : `None of your investments is in profit right now. ${top.def.name} has lost the least.`,
    bullets: sorted.slice(0, 3).map((p) =>
      money(p.totalReturn > 0 ? `${p.def.name}, ${fmtPct(p.totalReturn / gains, 0)} of your gains` : p.def.name, p.totalReturn),
    ),
    meaning: !any
      ? 'Every investment is worth less than what you spent on it, counting sales and income.'
      : top.totalReturn / gains > 0.25
        ? 'A large share of your gains comes from one investment, so your results lean on how it does.'
        : 'Your gains are spread fairly widely.',
    cannotConfirm: `Past contribution does not predict future contribution. The weakest so far is ${worst.def.name} at ${fmtSigned(worst.totalReturn)}.`,
    figures: [
      money('On paper', top.unrealised),
      money('From sales', top.realised),
      { label: 'Income', value: fmtMoney(top.income) },
      money('All investments, total', total),
    ],
    period: 'Since you started, to 30 Nov 2026 (price change + sales + dividends)',
  }
}

function owned(): AIAnswer {
  const sorted = [...POSITIONS].sort((a, b) => b.value - a.value)
  return {
    intent: 'owned',
    headline: `You hold ${POSITIONS.length} investments: ${POSITIONS.filter((p) => p.def.kind === 'stock').length} companies and ${POSITIONS.filter((p) => p.def.kind === 'fund').length} funds.`,
    bullets: sorted.map(
      (p) => `${p.def.name} (${fmtPct(p.weight, 0)}): ${p.def.blurb}`,
    ),
    meaning:
      'Owning a share means owning a small slice of that business. A fund means owning slices of many businesses or loans at once.',
    figures: [
      { label: 'Investments', value: String(POSITIONS.length) },
      { label: 'Invested value', value: fmtMoney(sorted.reduce((s, p) => s + p.value, 0)) },
    ],
    period: 'Holdings as of 30 Nov 2026',
  }
}

function sector(): AIAnswer {
  const c = getConcentration()
  const sectors = bySector()
  const heavy = c.topSector.weight > 0.3
  return {
    intent: 'sector',
    ...(heavy && {
      indicator: { label: 'Watch', value: `${fmtPct(c.topSector.weight, 0)} in ${c.topSector.label}`, tone: 'caution' as Tone },
    }),
    headline: heavy
      ? `Not very. ${fmtPct(c.topSector.weight, 0)} of your investments are in one area, ${c.topSector.label}.`
      : `Across ${sectors.length} areas. The largest, ${c.topSector.label}, is ${fmtPct(c.topSector.weight, 0)} of your investments.`,
    bullets: [
      ...sectors.slice(0, 4).map((s) => `${s.label}: ${fmtPct(s.weight, 0)}`),
      `Your three largest holdings make up ${fmtPct(c.topThreeWeight, 0)} of your investments.`,
      `Spread-wise, that behaves roughly like holding ${c.effectiveHoldings.toFixed(1)} equal-sized investments.`,
    ],
    meaning:
      'Technology appears in both a company and a global fund, so it can move together. Spreading across different sectors means one weak area hurts less.',
    cannotConfirm: 'There is no universally right level. It depends on your goals and how much a fall would affect you.',
    figures: [
      { label: `Top sector (${c.topSector.label})`, value: fmtPct(c.topSector.weight, 1) },
      { label: `Top holding (${c.topHolding.def.ticker})`, value: fmtPct(c.topHolding.weight, 1) },
      { label: 'Top 3 holdings', value: fmtPct(c.topThreeWeight, 1) },
    ],
    period: 'Weights as of 30 Nov 2026',
  }
}

function earned(): AIAnswer {
  const s = getSummary()
  const locked = s.realised + s.dividends - s.fees
  return {
    intent: 'earned',
    graph: { kind: 'profit', range: 'ALL' },
    indicator: profitOrLoss(s.gain, s.gainPct, 'since you started'),
    headline:
      s.gain >= 0
        ? `You are in profit by ${fmtMoney(s.gain)} on ${fmtMoney(s.contributed)} put in.`
        : `You are in loss by ${fmtMoney(-s.gain)} on ${fmtMoney(s.contributed)} put in.`,
    bullets: [
      money('On paper (still held)', s.unrealised),
      money('From sales', s.realised),
      money('Dividends and interest', s.dividends),
      { label: 'Fees paid', value: fmtSigned(-s.fees, 2) },
    ],
    meaning: `${fmtSigned(locked)} is locked in, from sales and income after fees. The other ${fmtSigned(s.unrealised)} is on paper and can still change.`,
    cannotConfirm: 'These figures use the mock data and a simple average-cost method. Taxes are not included.',
    figures: [
      { label: 'Put in', value: fmtMoney(s.contributed) },
      { label: 'Worth now', value: fmtMoney(s.totalValue) },
      money(s.gain >= 0 ? 'Profit' : 'Loss', s.gain),
    ],
    period: 'Since you started, to 30 Nov 2026',
  }
}

function risk(): AIAnswer {
  const c = getConcentration()
  const m = getAdvancedMetrics('ALL')
  const eqDd = worstEquityDrawdown()
  const sIdx = POSITIONS.filter((p) => p.def.sector !== 'Bonds').reduce((s, p) => s + p.weight, 0)
  const weak = [...POSITIONS].sort((a, b) => a.unrealisedPct - b.unrealisedPct)[0]
  return {
    intent: 'risk',
    graph: { kind: 'portfolio', range: '1Y' },
    indicator: { label: 'Watch', value: `${fmtPct(sIdx, 0)} in shares`, tone: 'caution', note: 'moves with the market' },
    headline: 'Your biggest risk is that most of your money moves with the stock market.',
    bullets: [
      `${fmtPct(sIdx, 0)} of your investments are in shares and equity funds, which can fall together in a weak market.`,
      `${fmtPct(c.topSector.weight, 0)} sits in ${c.topSector.label}, your most concentrated sector.`,
      `In this mock history, your shares and equity funds fell as much as ${fmtPct(Math.abs(eqDd), 1)} from a peak. Larger falls are possible.`,
      percent(`Weakest on paper: ${weak.def.name}`, weak.unrealisedPct),
    ],
    meaning:
      'Risk here is the chance your investments are worth less when you need them. The longer you can wait, the more time you have to recover from falls.',
    cannotConfirm: 'Past ups and downs are not a forecast. This does not account for events outside the data.',
    figures: [
      { label: 'In shares & equity funds', value: fmtPct(sIdx, 0) },
      { label: 'Worst fall in this history', value: fmtPct(eqDd, 1), tone: 'down' },
      { label: 'Yearly ups & downs (volatility)', value: fmtPct(m.volatility, 1) },
    ],
    period: `${fmtDateShort(m.drawdownFrom)} to ${fmtDateShort(m.drawdownTo)} was the largest portfolio dip`,
  }
}

function liquidity(): AIAnswer {
  const s = getSummary()
  const eq = POSITIONS.filter((p) => p.def.sector !== 'Bonds').reduce((a, p) => a + p.value, 0)
  const bonds = POSITIONS.filter((p) => p.def.sector === 'Bonds').reduce((a, p) => a + p.value, 0)
  const eqDd = worstEquityDrawdown()
  const worstCaseEq = eq * (1 + eqDd)
  return {
    intent: 'liquidity',
    headline: `You could sell, but the amount you receive depends on prices on that day.`,
    bullets: [
      `Cash on hand: ${fmtMoney(s.cash)}.`,
      `Bond fund: ${fmtMoney(bonds)}. It usually moves less than shares, but it can still dip.`,
      `Shares and equity funds: ${fmtMoney(eq)}. These are the part most exposed to a bad month.`,
      `If shares and equity funds fell as much as they did at their worst in this mock history (${fmtPct(Math.abs(eqDd), 1)}), that part would be about ${fmtMoney(worstCaseEq)}.`,
    ],
    meaning:
      'If you will need money within about a year, keep that amount somewhere steadier than shares, and separate from these investments.',
    cannotConfirm: 'Selling takes a short time to settle, and tax or exit charges may apply. This prototype does not calculate them.',
    figures: [
      { label: 'Cash', value: fmtMoney(s.cash) },
      { label: 'Bond fund', value: fmtMoney(bonds) },
      { label: 'Shares & equity funds', value: fmtMoney(eq) },
    ],
    period: 'Values as of 30 Nov 2026',
  }
}

function notInvested(intent: string, what: string): AIAnswer {
  return {
    intent,
    headline: `You have not invested in ${what}.`,
    bullets: [],
    meaning: 'There is nothing to show for it in this portfolio.',
    figures: [],
    period: 'Holdings as of 30 Nov 2026',
  }
}

function sip(): AIAnswer {
  const list = getSips()
  if (list.length === 0) return notInvested('sip', 'any SIP')
  const invested = list.reduce((s, x) => s + x.invested, 0)
  const value = list.reduce((s, x) => s + x.value, 0)
  return {
    intent: 'sip',
    indicator: profitOrLoss(value - invested, value / invested - 1, 'all SIPs'),
    headline: `Your SIPs are ${value >= invested ? "up" : "down"} ${fmtMoney(Math.abs(value - invested))} on ${fmtMoney(invested)} put in.`,
    bullets: list.map((x) => percent(`${x.def.name}, about ${fmtMoney(x.monthly)} a month`, x.gainPct)),
    meaning: 'A SIP invests a fixed amount every month, so you buy more units when the price is low and fewer when it is high.',
    cannotConfirm: 'A SIP does not guarantee a profit. The value can fall below what you put in.',
    figures: [
      { label: 'Put in through SIPs', value: fmtMoney(invested) },
      { label: 'Worth now', value: fmtMoney(value) },
      money(paperLabel(value - invested), value - invested),
    ],
    period: 'Since your first SIP, to 30 Nov 2026',
  }
}

function nifty(): AIAnswer {
  const p = getNifty()
  if (!p) return notInvested('nifty', 'a Nifty fund')
  const week = getPriceChange(p.def.id, '1W')
  return {
    intent: 'nifty',
    graph: { kind: 'holding', range: '1Y', id: p.def.id },
    indicator: profitOrLoss(p.unrealised, p.unrealisedPct, 'since you bought'),
    headline: `Your Nifty 50 fund is ${p.unrealised >= 0 ? "up" : "down"} ${fmtMoney(Math.abs(p.unrealised))} (${fmtSignedPct(p.unrealisedPct)}) since you bought.`,
    bullets: [
      percent('Last trading day', p.dayChangePct),
      percent('Past week', week),
      { label: 'Share of your investments', value: fmtPct(p.weight, 0) },
    ],
    meaning: 'This fund owns small parts of 50 large Indian companies, so it moves with the overall market.',
    cannotConfirm: 'The mock data has no market news, so I cannot say why the price moved or where it goes next.',
    figures: [
      { label: 'You paid', value: fmtMoney(p.costBasis) },
      { label: 'Worth now', value: fmtMoney(p.value) },
      money(paperLabel(p.unrealised), p.unrealised),
    ],
    period: 'Since you bought, to 30 Nov 2026 (mock prices, not the real index)',
  }
}

function goals(): AIAnswer {
  const list = getGoals().sort((a, b) => b.progress - a.progress)
  return {
    intent: 'goals',
    headline: `${list[0].def.name} is closest, at ${fmtPct(list[0].progress, 0)} of its target.`,
    bullets: list.map(
      (g) => `${g.def.name}: ${fmtPct(g.progress, 0)} of ${fmtMoney(g.def.targetAmount)}, ${g.yearsLeft.toFixed(1)} years left.`,
    ),
    meaning: 'This compares what your earmarked investments are worth today with each target.',
    cannotConfirm: 'I cannot say whether you will reach a target. That depends on future prices and how much you add.',
    figures: list.map((g) => ({ label: g.def.name, value: fmtMoney(g.currentValue) })),
    period: 'Values as of 30 Nov 2026',
  }
}

/** Shared by "I'm in loss" and "should I sell": questions to check, never an instruction. */
function thingsToCheck(): string[] {
  const s = getSummary()
  const c = getConcentration()
  const goal = getGoals().sort((a, b) => a.yearsLeft - b.yearsLeft)[0]
  return [
    `When do you need the money? Your nearest goal, ${goal.def.name}, is ${goal.yearsLeft.toFixed(1)} years away, and you hold ${fmtMoney(s.cash)} in cash.`,
    'Has something changed in the business, or only in its price? My data cannot tell you.',
    `Is too much in one place? Your largest area, ${c.topSector.label}, is ${fmtPct(c.topSector.weight, 0)}.`,
  ]
}

function loss(): AIAnswer {
  const s = getSummary()
  const losers = [...POSITIONS].filter((p) => p.totalReturn < 0).sort((a, b) => a.totalReturn - b.totalReturn)
  const inLoss = s.gain < 0
  return {
    intent: 'loss',
    graph: { kind: 'profit', range: 'ALL' },
    indicator: profitOrLoss(s.gain, s.gainPct, 'since you started'),
    headline: inLoss
      ? `You are ${fmtMoney(-s.gain)} below the ${fmtMoney(s.contributed)} you put in.`
      : `You are not in loss overall. ${losers.length} of ${POSITIONS.length} investments ${losers.length === 1 ? 'is' : 'are'} in loss.`,
    bullets: [...losers.slice(0, 3).map((p) => money(p.def.name, p.totalReturn)), ...thingsToCheck()],
    meaning: inLoss
      ? s.unrealised < 0
        ? `${fmtMoney(-s.unrealised)} of loss is on paper: prices are below what you paid. It could recover or fall further, and it becomes final only if you sell.`
        : 'This loss comes from sales and fees you have already paid, so it is locked in.'
      : 'A single investment in loss is offset by the others. It becomes final only if you sell it.',
    cannotConfirm: 'I cannot say whether or when prices will recover, and I will not tell you to buy, hold or sell.',
    figures: [
      { label: 'Put in', value: fmtMoney(s.contributed) },
      { label: 'Worth now', value: fmtMoney(s.totalValue) },
      money('On paper', s.unrealised),
      money('Locked in (sales, income, fees)', s.realised + s.dividends - s.fees),
    ],
    period: 'Since you started, to 30 Nov 2026',
  }
}

function sell(): AIAnswer {
  const s = getSummary()
  return {
    intent: 'sell',
    graph: { kind: 'portfolio', range: '1Y' },
    indicator: profitOrLoss(s.gain, s.gainPct, 'since you started'),
    headline: 'I cannot tell you to buy, sell or hold. Here is what to check first.',
    bullets: thingsToCheck(),
    meaning: `Selling turns a paper ${s.unrealised >= 0 ? 'profit' : 'loss'} into a final one. Until then it can still change, in either direction.`,
    cannotConfirm: 'I do not know future prices, your tax position or exit charges. A SEBI-registered adviser can look at your full situation.',
    figures: [money('On paper', s.unrealised), { label: 'Cash available', value: fmtMoney(s.cash) }],
    period: 'Values as of 30 Nov 2026',
  }
}

function predict(): AIAnswer {
  return {
    intent: 'predict',
    headline: 'I cannot predict prices or returns.',
    bullets: [],
    meaning: 'I can show what has happened so far and what your portfolio is exposed to. Nobody can say what happens next.',
    figures: [],
    period: '',
  }
}

const HANDLERS: Record<string, () => AIAnswer> = {
  predict,
  loss,
  sell,
  goals,
  sip,
  nifty,
  beginner,
  drop: () => drop(),
  best,
  owned,
  sector,
  earned,
  risk,
  liquidity,
}

export function answerById(id: string): AIAnswer {
  return HANDLERS[id]()
}

const KEYWORDS: Array<[string, RegExp]> = [
  ['predict', /\b(predict|forecast|tomorrow|will (it|my|the|this|prices?|nifty)|going to (rise|fall|go|drop))\b/i],
  ['sell', /\b(should i (buy|sell|hold)|what (should|to) (i )?buy)\b|^\s*(buy|purchase|order|invest)\b/i],
  ['sip', /\bsips?\b/i],
  ['nifty', /\bnifty/i],
  ['goals', /\b(goals?|on track|target|down payment|retire)/i],
  ['sell', /\b(sell|exit|get out)\b/i],
  ['loss', /\b(in (a )?loss|at a loss|losing|losses|lost money|below what i)/i],
  ['drop', /\b(drop|fall|fell|down|lost|loss|declin|dip)|why.*(change|move)/i],
  ['liquidity', /\b(need (this|the|my) money|next year|withdraw|emergency|cash out|access)/i],
  ['sector', /\b(sector|concentrat|depend|diversif|too much)/i],
  ['risk', /\b(risk|danger|worst|safe|volatil)/i],
  ['best', /\b(best|top|most|contribut|winner|perform|driving)/i],
  ['earned', /\b(earn|made|profit|gain|return|how much)/i],
  ['owned', /\b(own|business|compan|holding|stock|fund|invested in)/i],
  ['beginner', /\b(explain|beginner|simpl|basic|summary|overview|new to)/i],
]

export function answerQuestion(text: string): AIAnswer {
  const t = text.trim()
  const asksDrop = /\b(drop|fall|fell|down|lost|declin|dip)/i.test(t) && !/down payment/i.test(t)
  if (asksDrop && !/\b(sips?|nifty)\b/i.test(t) && /\b(today|yesterday)\b/i.test(t)) return drop('1D')
  for (const [id, re] of KEYWORDS) {
    if (re.test(t)) return HANDLERS[id]()
  }
  return {
    intent: 'unknown',
    headline: "I can only answer questions about this portfolio. You could try one of these.",
    bullets: SUGGESTIONS.slice(0, 5).map((s) => s.label),
    cannotConfirm:
      'I do not have market news, forecasts or advice. I will not guess at prices or tell you what to buy or sell.',
    figures: [],
    period: '',
  }
}
