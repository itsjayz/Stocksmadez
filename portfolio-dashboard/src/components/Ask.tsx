import { ArrowUp, Mic, Square, TriangleAlert } from 'lucide-react'
import * as m from 'motion/react-m'
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { useAudioAmplitude, useSimulatedAmplitude, type AIState } from '@/components/smoothui/ai-core'
import { Segmented } from '@/components/ui'
import { COPY, promptsFor, userType, type Mode } from '@/lib/assistant'
import type { Assistant, Phase } from '@/hooks/useAssistant'
import { useMedia } from '@/hooks/useMedia'
import type { Detail, Purpose } from '@/hooks/useSettings'
import { cn } from '@/lib/utils'

const SiriOrb = lazy(() => import('@/components/smoothui/siri-orb'))
const loadConversation = () => import('@/components/Conversation')
const Conversation = lazy(loadConversation)

/** Long enough for any portfolio question. */
const MAX = 300

interface RecognitionLike {
  lang: string
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
}
type RecognitionCtor = new () => RecognitionLike

function getRecognition(): RecognitionCtor | undefined {
  // Set when building for a place that blocks the microphone: no control that does nothing.
  if (import.meta.env.VITE_NO_MIC) return undefined
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

const ORB_STATE: Record<Phase, AIState> = {
  idle: 'idle',
  listening: 'listening',
  thinking: 'thinking',
  responding: 'streaming',
  done: 'done',
}

/** Shown under the orb while something is happening. At rest the orb says nothing. */
const PHASE_LABEL: Record<Phase, string> = {
  idle: '',
  listening: 'Listening…',
  thinking: 'Thinking…',
  responding: 'Responding…',
  done: '',
}

// Tuned so the orb renders in the hue of --color-accent (#2d258d). Its contrast and
// saturation filters push colours bluer, so these are softer than what you see.
const ORB_COLORS = {
  bg: 'oklch(22% 0.06 284)',
  c1: 'oklch(47% 0.13 284)',
  c2: 'oklch(64% 0.09 284)',
  c3: 'oklch(42% 0.12 284)',
  c4: 'oklch(54% 0.11 284)',
}
const ORB_PX = 128
const MOVE = { duration: 0.4, ease: [0.2, 0, 0, 1] as const }

/**
 * One assistant, two weights, always on the same screen. Quiet under the data by
 * default. When the user interacts with it (`active`) the data scales down and
 * this takes the emphasis.
 * The input is the same element in both, so focus and text survive the switch.
 */
export function Ask({
  assistant,
  detail,
  purposes,
  active,
  compact,
  graphs,
  onGraphs,
  onActivate,
}: {
  assistant: Assistant
  detail: Detail
  purposes: Purpose[]
  active: boolean
  /** On topic pages: just the bar, no orb or title. */
  compact: boolean
  /** Show graphs inside answers; the choice is remembered. */
  graphs: boolean
  onGraphs: (on: boolean) => void
  onActivate: () => void
}) {
  const { phase, messages, revealed, ask, stop, setListening } = assistant
  const [text, setText] = useState('')
  const [warning, setWarning] = useState('')
  const [micOn, setMicOn] = useState(false)
  const recRef = useRef<RecognitionLike | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const Recog = useMemo(() => getRecognition(), [])
  const mic = useAudioAmplitude()
  const simulated = useSimulatedAmplitude(ORB_STATE[phase])
  const [mode, setMode] = useState<Mode>('chat')
  const type = userType(purposes, detail)
  const prompts = useMemo(() => promptsFor(type, mode), [type, mode])

  const busy = phase === 'thinking' || phase === 'responding'
  const empty = messages.length === 0
  const asked = new Set(
    messages.flatMap((msg) =>
      mode === 'chat' && msg.role === 'assistant'
        ? [msg.answer.intent]
        : mode === 'tasks' && msg.role === 'report'
          ? [msg.report.intent]
          : [],
    ),
  )
  const followUps = prompts.filter((s) => !asked.has(s.id)).slice(0, 2)
  const short = useMedia('(max-height: 779px)')
  /** Tall enough to pin the chat box; must match `tall` in index.css. */
  const tall = useMedia('(min-height: 640px)')
  const orbSize = !active ? 48 : !empty ? 44 : !tall ? 56 : short ? 72 : ORB_PX

  // One short sentence per event for screen readers. The answer itself is not a
  // live region: it arrives in stages and would be read out in fragments.
  const last = messages[messages.length - 1]
  const spoken = micOn
    ? 'Listening'
    : phase === 'thinking'
      ? 'Thinking'
      : !last || phase === 'responding'
        ? ''
        : last.role === 'user'
          ? 'Stopped'
          : last.role === 'report'
            ? `Report ready: ${last.report.title}. ${last.report.summary}`
            : `Answer ready: ${last.answer.headline}`
  const problem =
    mic.status === 'denied' ? 'Microphone blocked. You can still type.' : warning || (text.length >= MAX ? `That is the limit of ${MAX} characters.` : '')

  useEffect(() => () => recRef.current?.stop(), [])

  // Leaving by any route (Back, Esc, the browser) also leaves the input.
  useEffect(() => {
    if (!active) inputRef.current?.blur()
    else void loadConversation()
  }, [active])

  // Typing counts as "listening" for the orb.
  useEffect(() => {
    if (!micOn) setListening(text.length > 0)
  }, [text, micOn, setListening])

  // Keep the latest question at the top, so a long answer or report is read from its start.
  const latest = () => {
    const all = threadRef.current?.querySelectorAll<HTMLElement>('[data-question]')
    return all?.[all.length - 1]
  }
  useEffect(() => {
    const q = latest()
    if (!tall || !q) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    threadRef.current!.scrollTo({ top: q.offsetTop, behavior: smooth ? 'smooth' : 'auto' })
  }, [messages.length, revealed, active, tall])
  // On short screens the page is what scrolls: move it once per message, not per stage.
  useEffect(() => {
    if (!tall) latest()?.scrollIntoView({ block: 'start' })
  }, [messages.length, tall])

  const submit = (q: string, id?: string) => {
    if (busy) return
    onActivate()
    if (!q.trim()) {
      if (active) setWarning('Type a question first.')
      inputRef.current?.focus()
      return
    }
    setText('')
    setWarning('')
    ask(q, id, mode)
  }

  const startMic = () => {
    if (!Recog || busy) return
    const r = new Recog()
    r.lang = 'en-IN'
    r.interimResults = false
    let heard = ''
    r.onresult = (e) => {
      heard = e.results[0]?.[0]?.transcript ?? ''
    }
    r.onerror = () => r.stop()
    r.onend = () => {
      mic.stop()
      setMicOn(false)
      setListening(false)
      if (heard) ask(heard.slice(0, MAX), undefined, mode)
    }
    recRef.current = r
    onActivate()
    setMicOn(true)
    setListening(true)
    void mic.start()
    r.start()
  }

  const showMic = !!Recog && !busy && !text
  const side = cn(
    'grid size-14 shrink-0 place-items-center rounded-[16px] transition-colors',
    active ? 'bg-accent text-white hover:bg-accent-hover' : 'bg-card text-mute hover:bg-card-2 hover:text-ink',
  )

  return (
    <section
      id="assistant"
      aria-label="Ask your AI"
      className={cn(
        'mx-auto flex w-full flex-col',
        active ? cn('max-w-[1040px] flex-1', !empty && 'tall:min-h-0') : 'max-w-[680px]',
      )}
    >
      <p role="status" className="sr-only">
        {spoken}
      </p>
      {!compact && (
        <m.div
          layout="position"
          transition={MOVE}
          className={cn('relative z-10 flex flex-col items-center text-center', active && empty && 'mt-auto')}
        >
          <div
            aria-hidden="true"
            className="transition-[width,height] duration-[400ms] ease-[cubic-bezier(0.2,0,0,1)]"
            style={{ width: orbSize, height: orbSize }}
          >
            <div
              className="origin-top-left transition-transform duration-[400ms] ease-[cubic-bezier(0.2,0,0,1)]"
              style={{ width: ORB_PX, height: ORB_PX, transform: `scale(${orbSize / ORB_PX})` }}
            >
              <Suspense fallback={<div className="size-full rounded-full bg-accent" />}>
                <SiriOrb
                  size={`${ORB_PX}px`}
                  state={ORB_STATE[phase]}
                  colors={ORB_COLORS}
                  amplitude={mic.status === 'active' ? mic.amplitude : simulated}
                  animationDuration={16}
                />
              </Suspense>
            </div>
          </div>
          <h2
            tabIndex={-1}
            className={cn(
              'mt-4 outline-none text-balance font-semibold tracking-tight transition-colors duration-300',
              active && empty ? 'text-[26px] leading-tight text-ink' : 'text-base text-mute',
              active && !empty && 'sr-only',
            )}
          >
            {active ? COPY[type].headline : 'Ask your AI'}
          </h2>
          {active && empty && <p className="mt-1.5 text-base text-mute">{COPY[type].description}</p>}
          {active && !empty && (
            <p aria-hidden="true" className="mt-2 min-h-4 text-xs text-faint">
              {PHASE_LABEL[phase]}
            </p>
          )}
        </m.div>
      )}

      {active && !empty && (
        <div
          ref={threadRef}
          role="region"
          aria-label="Conversation"
          tabIndex={0}
          className="relative z-10 mt-4 flex-1 overscroll-contain tall:min-h-[160px] tall:overflow-y-auto"
        >
          <div className="space-y-8 pb-6 pr-1">
            <Suspense fallback={null}>
              <Conversation messages={messages} revealed={revealed} detail={detail} graphs={graphs} onGraphs={onGraphs} />
            </Suspense>
            {phase === 'thinking' && (
              <p className="flex items-center gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-1.5 animate-pulse rounded-full bg-mute"
                    style={{ animationDelay: `${i * 180}ms` }}
                  />
                ))}
              </p>
            )}
            {!busy && followUps.length > 0 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested follow-ups">
                {followUps.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => submit(s.label, s.id)}
                    className="rounded-full bg-card px-4 py-2 text-sm text-mute transition-colors hover:bg-card-2 hover:text-ink"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {active && (
        <m.div
          layout="position"
          transition={MOVE}
          className={cn('relative z-10 flex justify-center', empty ? (short ? 'mt-5' : 'mt-7') : 'mt-3')}
        >
          <Segmented<Mode>
            value={mode}
            onChange={setMode}
            label="How the assistant works"
            options={[
              { value: 'chat', label: 'Chat', hint: 'Questions, explanations and insights' },
              { value: 'tasks', label: 'Tasks', hint: 'Reports, comparisons and reviews' },
            ]}
          />
        </m.div>
      )}

      <m.form
        layout="position"
        transition={MOVE}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit(text)
        }}
        className={cn('relative isolate z-0 flex items-center gap-3', compact && !active ? '' : active ? 'mt-3' : 'mt-4')}
      >
        <div
          aria-hidden="true"
          className={cn('ask-glow transition-opacity duration-700', active ? 'opacity-100' : 'opacity-0')}
        >
          <i />
          <i />
          <i />
        </div>
        <label htmlFor="ask" className="sr-only">
          Ask your AI
        </label>
        <input
          id="ask"
          ref={inputRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setWarning('')
            if (e.target.value) onActivate()
          }}
          // Not on focus: passing through with Tab must not rearrange the screen.
          onClick={onActivate}
          maxLength={MAX}
          enterKeyHint="send"
          aria-describedby="ask-problem ask-left"
          aria-invalid={warning ? true : undefined}
          readOnly={micOn}
          placeholder={
            micOn
              ? 'Listening…'
              : !active
                ? 'Ask'
                : mode === 'tasks'
                  ? 'What should I prepare?'
                  : 'Ask about your portfolio'
          }
          autoComplete="off"
          className={cn(
            'h-14 min-w-0 flex-1 rounded-[16px] border px-5 text-base transition-colors duration-300 placeholder:text-faint',
            active ? 'border-accent-soft bg-card focus:border-transparent' : 'border-transparent bg-card hover:bg-card-2',
          )}
        />
        {busy ? (
          <button type="button" onClick={stop} aria-label="Stop" className={side}>
            <Square className="size-4 fill-current" />
          </button>
        ) : showMic ? (
          <button
            type="button"
            onClick={() => (micOn ? recRef.current?.stop() : startMic())}
            aria-pressed={micOn}
            aria-label="Ask by voice"
            className={side}
          >
            <Mic className="size-5" />
          </button>
        ) : (
          <button type="submit" aria-label="Send" className={side}>
            <ArrowUp className="size-5" />
          </button>
        )}
      </m.form>
      <p id="ask-problem" role="status" className={cn('relative z-10 text-center text-sm text-warn', problem && active && 'mt-3')}>
        {active && problem && (
          <>
            <TriangleAlert className="mr-1.5 inline size-4 align-[-3px]" aria-hidden="true" />
            {problem}
          </>
        )}
      </p>
      <p id="ask-left" className={cn('relative z-10 text-center text-xs text-mute', text.length >= MAX - 60 && 'mt-2')}>
        {text.length >= MAX - 60 && text.length < MAX && `${MAX - text.length} characters left`}
      </p>
      {active && empty && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="relative z-10 mt-5 flex flex-wrap justify-center gap-2"
        >
          {prompts.slice(0, 3).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => submit(s.label, s.id)}
              className="rounded-full bg-card px-4 py-2.5 text-sm text-mute transition-colors hover:bg-card-2 hover:text-ink"
            >
              {s.label}
            </button>
          ))}
        </m.div>
      )}
      {active && (
        <p className={cn('relative z-10 text-center text-xs text-mute', empty ? cn('mb-auto', short ? 'mt-4' : 'mt-6') : 'mt-3')}>
          Mock data. No predictions, no advice to buy or sell.
        </p>
      )}
    </section>
  )
}
