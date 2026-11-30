import { ArrowDown, ArrowUp, Info, Minus, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { AnswerGraph } from '@/components/Graphs'
import { STAGES } from '@/hooks/useAssistant'
import type { Detail } from '@/hooks/useSettings'
import type { AIAnswer, Line, Tone } from '@/lib/ai'
import { cn } from '@/lib/utils'

/** Every tone is an icon, a colour and a spoken word, so colour is never the only signal. */
const TONE: Record<Tone, { Icon: typeof ArrowUp; text: string; badge: string; said: string }> = {
  up: { Icon: ArrowUp, text: 'text-gain', badge: 'bg-gain/15 text-gain', said: 'Up' },
  down: { Icon: ArrowDown, text: 'text-loss', badge: 'bg-loss/15 text-loss', said: 'Down' },
  flat: { Icon: Minus, text: 'text-mute', badge: 'bg-card-2 text-mute', said: 'No change' },
  caution: { Icon: TriangleAlert, text: 'text-warn', badge: 'bg-warn/15 text-warn', said: 'Caution' },
}

export function Value({ line }: { line: Line }) {
  if (!line.tone) return <span className="num whitespace-nowrap font-medium">{line.value}</span>
  const { Icon, text, said } = TONE[line.tone]
  return (
    <span className={cn('num inline-flex items-center gap-1 whitespace-nowrap font-medium', text)}>
      <Icon className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{said} </span>
      {line.value}
    </span>
  )
}

/** The one signal above an answer: profit, loss, or something to watch. */
export function Indicator({ line }: { line: NonNullable<AIAnswer['indicator']> }) {
  const { Icon, text, badge, said } = TONE[line.tone ?? 'flat']
  return (
    <div className="flex items-center gap-3.5 pb-1">
      <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', badge)} aria-hidden="true">
        <Icon className="size-5" strokeWidth={2.5} />
      </span>
      <p className="min-w-0 leading-tight">
        <span className="sr-only">{said}. </span>
        <span className="block text-sm text-mute">
          {line.label}
          {line.note && <span className="text-faint"> · {line.note}</span>}
        </span>
        <span className={cn('num mt-1 block text-[22px] font-semibold leading-none tracking-tight', text)}>
          {line.value}
        </span>
      </p>
    </div>
  )
}

export function Answer({
  answer,
  revealed,
  detail,
  graphs,
  onGraphs,
}: {
  answer: AIAnswer
  revealed: number
  detail: Detail
  graphs: boolean
  onGraphs: (on: boolean) => void
}) {
  const [showGraph, setShowGraph] = useState(graphs)
  const g = answer.graph
  const detailed = detail === 'detailed'
  // Simple shows the conclusion first. Detailed shows the figures first.
  const [showWhy, setShowWhy] = useState(detail !== 'simple')
  const [showFigures, setShowFigures] = useState(detailed)
  const [showSimple, setShowSimple] = useState(!detailed)

  const toggle = (on: boolean, set: (v: boolean) => void, show: string, hide: string) => (
    <button
      type="button"
      aria-expanded={on}
      onClick={() => set(!on)}
      className="rounded-full border border-line px-3 py-1 text-xs text-mute transition-colors hover:border-line-strong hover:text-ink"
    >
      {on ? hide : show}
    </button>
  )

  const figures = showFigures && answer.figures.length > 0 && revealed >= STAGES && (
    <div className="rounded-inner border border-line bg-card p-3">
      <dl className="num space-y-1">
        {answer.figures.map((f) => (
          <div key={f.label} className="flex justify-between gap-3">
            <dt className="text-mute">{f.label}</dt>
            <dd className="text-right">
                <Value line={f} />
              </dd>
          </div>
        ))}
      </dl>
    </div>
  )

  return (
    <div className="max-w-[760px] space-y-3 text-sm leading-relaxed">
      <span className="sr-only">Assistant: </span>
      {answer.indicator && <Indicator line={answer.indicator} />}
      <p className="text-base font-semibold leading-snug">{answer.headline}</p>
      {detailed && figures}
      {revealed >= 2 && showSimple && answer.meaning && <p>{answer.meaning}</p>}
      {revealed >= 3 && showWhy && answer.bullets.length > 0 && (
        <ul className="space-y-2">
          {answer.bullets.map((b) =>
            typeof b === 'string' ? (
              <li key={b} className="flex gap-2.5">
                <span className="mt-[9px] size-1 shrink-0 rounded-full bg-faint" aria-hidden="true" />
                {b}
              </li>
            ) : (
              <li key={b.label} className="flex items-baseline justify-between gap-4">
                <span className="text-mute">{b.label}</span>
                <Value line={b} />
              </li>
            ),
          )}
        </ul>
      )}
      {revealed >= 4 && answer.cannotConfirm && (
        <p className="flex gap-2.5 text-mute">
          <Info className="mt-1 size-3.5 shrink-0 text-faint" aria-hidden="true" />
          <span>
            <span className="font-medium text-ink">What I can’t confirm: </span>
            {answer.cannotConfirm}
          </span>
        </p>
      )}
      {!detailed && figures}
      {g && showGraph && revealed >= STAGES && (
        <div className="rounded-[16px] bg-card p-4 sm:p-5">
          <AnswerGraph graph={g} />
        </div>
      )}
      {revealed >= STAGES && (
        <>
          {answer.period && <p className="text-xs text-faint">{answer.period}</p>}
          <div className="flex flex-wrap gap-2">
            {g &&
              toggle(
                showGraph,
                (on) => {
                  setShowGraph(on)
                  onGraphs(on)
                },
                'Show graph',
                'Hide graph',
              )}
            {detail === 'simple' && answer.bullets.length > 0 && toggle(showWhy, setShowWhy, 'More detail', 'Less detail')}
            {answer.figures.length > 0 &&
              toggle(showFigures, setShowFigures, 'Show the calculation', 'Hide the calculation')}
            {detailed && answer.meaning && toggle(showSimple, setShowSimple, 'Explain this simply', 'Hide explanation')}
          </div>
        </>
      )}
    </div>
  )
}
