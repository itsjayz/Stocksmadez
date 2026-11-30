import { useCallback, useEffect, useRef, useState } from 'react'
import { answerById, answerQuestion, type AIAnswer } from '@/lib/ai'
import type { Mode } from '@/lib/assistant'
import { runTask, type Report } from '@/lib/tasks'

export type Phase = 'idle' | 'listening' | 'thinking' | 'responding' | 'done'

/** Answer blocks are revealed in this order while the orb is "responding". */
export const STAGES = 5

export type Message =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'assistant'; answer: AIAnswer }
  | { id: number; role: 'report'; report: Report }

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A conversation thread. Lasts for the visit; nothing is stored or sent anywhere. */
export function useAssistant() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [messages, setMessages] = useState<Message[]>([])
  /** How much of the newest answer is visible. Older answers are always complete. */
  const [revealed, setRevealed] = useState(STAGES)
  const timers = useRef<number[]>([])
  const nextId = useRef(1)

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }, [])

  useEffect(() => clear, [clear])

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  /** Chat answers a question; Tasks prepares a report. By id (exact) or free text (keyword matched). */
  const ask = useCallback(
    (text: string, id?: string, mode: Mode = 'chat') => {
      const q = text.trim()
      if (!q) return
      clear()
      setMessages((m) => [...m, { id: nextId.current++, role: 'user', text: q }])
      setPhase('thinking')

      const make = (n: number): Message =>
        mode === 'tasks'
          ? { id: n, role: 'report', report: runTask(q, id) }
          : { id: n, role: 'assistant', answer: id ? answerById(id) : answerQuestion(q) }
      const quick = reduced()
      later(
        () => {
          setRevealed(quick ? STAGES : 1)
          const reply = make(nextId.current++)
          setMessages((m) => [...m, reply])
          setPhase('responding')
          if (!quick) for (let k = 2; k <= STAGES; k++) later(() => setRevealed(k), (k - 1) * 380)
          const end = quick ? 300 : STAGES * 380
          later(() => setPhase('done'), end)
          later(() => setPhase('idle'), end + 900)
        },
        quick ? 250 : 1200,
      )
    },
    [clear, later],
  )

  /** Stop generating: show what is there in full, or drop a pending answer. */
  const stop = useCallback(() => {
    clear()
    setRevealed(STAGES)
    setPhase('idle')
  }, [clear])

  /** Only moves between idle and listening; never interrupts thinking or responding. */
  const setListening = useCallback((on: boolean) => {
    setPhase((p) => (on ? (p === 'idle' || p === 'done' ? 'listening' : p) : p === 'listening' ? 'idle' : p))
  }, [])

  const newChat = useCallback(() => {
    clear()
    setPhase('idle')
    setMessages([])
    setRevealed(STAGES)
  }, [clear])

  return { phase, messages, revealed, ask, stop, setListening, newChat }
}

export type Assistant = ReturnType<typeof useAssistant>
