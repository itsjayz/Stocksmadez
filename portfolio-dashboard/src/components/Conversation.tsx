import { Answer } from '@/components/Answer'
import { ReportView } from '@/components/ReportView'
import { STAGES, type Message } from '@/hooks/useAssistant'
import type { Detail } from '@/hooks/useSettings'

/** The messages. Loaded with the first question, so home does not carry it. */
export default function Conversation({
  messages,
  revealed,
  detail,
  graphs,
  onGraphs,
}: {
  messages: Message[]
  revealed: number
  detail: Detail
  graphs: boolean
  onGraphs: (on: boolean) => void
}) {
  return messages.map((m, i) => {
    const shown = i === messages.length - 1 ? revealed : STAGES
    if (m.role === 'user')
      return (
        <div key={m.id} data-question="" className="flex scroll-mt-4 justify-end">
          <p className="max-w-[85%] rounded-[18px] bg-card-2 px-4 py-2.5 text-base wrap-anywhere">
            <span className="sr-only">You said: </span>
            {m.text}
          </p>
        </div>
      )
    if (m.role === 'report')
      return <ReportView key={m.id} report={m.report} revealed={shown} graphs={graphs} onGraphs={onGraphs} />
    return (
      <Answer
        key={`${m.id}-${detail}`}
        answer={m.answer}
        revealed={shown}
        detail={detail}
        graphs={graphs}
        onGraphs={onGraphs}
      />
    )
  })
}
