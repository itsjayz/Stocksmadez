import { Info } from 'lucide-react'
import { useState } from 'react'
import { Indicator, Value } from '@/components/Answer'
import { AnswerGraph } from '@/components/Graphs'
import { STAGES } from '@/hooks/useAssistant'
import type { Report } from '@/lib/tasks'
import { cn } from '@/lib/utils'

/** A structured document, so it reads differently from a chat answer. */
export function ReportView({
  report,
  revealed,
  graphs,
  onGraphs,
}: {
  report: Report
  revealed: number
  graphs: boolean
  onGraphs: (on: boolean) => void
}) {
  const [showGraph, setShowGraph] = useState(graphs)
  const done = revealed >= STAGES
  if (report.sections.length === 0) {
    return (
      <div className="max-w-[760px] text-sm leading-relaxed">
        <p className="text-base font-semibold">{report.title}</p>
        <p className="mt-2 text-mute">{report.summary}</p>
      </div>
    )
  }
  return (
    <article aria-label={report.title} className="rounded-[20px] bg-card p-5 text-sm leading-relaxed sm:p-7">
      <h3 className="text-lg font-semibold tracking-tight">{report.title}</h3>
      <p className="mb-5 mt-0.5 text-xs text-mute">{report.period}</p>
      {report.indicator && <Indicator line={report.indicator} />}
      <p className="mt-2 text-base">{report.summary}</p>

      {report.sections.map(
        (s, i) =>
          revealed >= Math.min(i + 2, STAGES) && (
            <section key={s.title} className="relative mt-7 overflow-x-auto">
              <table className="num w-full border-collapse text-left">
                <caption className="pb-2 text-left text-base font-semibold">{s.title}</caption>
                <thead>
                  <tr className="text-xs text-mute">
                    <th scope="col" className="py-2 pr-4 font-normal">
                      <span className="sr-only">Item</span>
                    </th>
                    {s.head.map((h) => (
                      <th key={h} scope="col" className="whitespace-nowrap py-2 pl-4 text-right font-normal">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.rows.map((r) => (
                    <tr key={r.label} className={cn('border-t border-line', r.total && 'border-line-strong font-semibold')}>
                      <th scope="row" className={cn('min-w-[108px] py-2.5 pr-4', r.total ? 'font-semibold' : 'font-normal text-mute')}>
                        {r.label}
                      </th>
                      {r.cells.map((c, k) => (
                        <td key={s.head[k]} className="py-2.5 pl-4 text-right">
                          {c.value && <Value line={{ label: s.head[k], ...c }} />}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {s.note && <p className="mt-2 text-xs text-mute">{s.note}</p>}
            </section>
          ),
      )}

      {done && report.cannotConfirm && (
        <p className="mt-7 flex gap-2.5 text-mute">
          <Info className="mt-1 size-3.5 shrink-0 text-faint" aria-hidden="true" />
          <span>
            <span className="font-medium text-ink">What this can’t confirm: </span>
            {report.cannotConfirm}
          </span>
        </p>
      )}
      {done && report.graph && (
        <div className="mt-5">
          {showGraph && (
            <div className="mb-4">
              <AnswerGraph graph={report.graph} />
            </div>
          )}
          <button
            type="button"
            aria-expanded={showGraph}
            onClick={() => {
              setShowGraph(!showGraph)
              onGraphs(!showGraph)
            }}
            className="rounded-full border border-line px-3 py-1 text-xs text-mute transition-colors hover:border-line-strong hover:text-ink"
          >
            {showGraph ? 'Hide graph' : 'Show graph'}
          </button>
        </div>
      )}
    </article>
  )
}
