import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HOLDING_DEFS } from '@/data/mock'
import { getNifty, getSips } from '@/lib/calc'
import { PAGE_TITLE, type Page } from '@/lib/pages'

export interface Screen {
  page: Page
  filter: 'all' | 'up' | 'down'
  /** Which investment, on the holding page. */
  holding?: string
  /** The AI has the emphasis. */
  asking: boolean
}

export type Target = { page: Page; filter?: Screen['filter']; holding?: string }

export const HOME: Screen = { page: 'home', filter: 'all', asking: false }

export function titleOf(s: Screen): string {
  if (s.asking) return 'your AI'
  if (s.page === 'holding') return HOLDING_DEFS.find((h) => h.id === s.holding)?.name ?? PAGE_TITLE.holding
  return PAGE_TITLE[s.page]
}

/**
 * Plain addresses such as #goals, #investments-up, #investments-bbmf and #goals-ask.
 * They work on any static host, and in places that keep only a simple #name.
 */
export function hrefOf(s: Target & { asking?: boolean }): string {
  const path =
    s.page === 'holding' ? `investments-${s.holding}` : s.filter && s.filter !== 'all' ? `${s.page}-${s.filter}` : s.page
  return `#${path}${s.asking ? '-ask' : ''}`
}

/** Anything unknown, or not held by this user, falls back to a page that exists. */
function parse(hash: string): Screen {
  const name = hash.replace(/^#\/?/, '')
  const asking = name.endsWith('-ask')
  const [first, part] = name.replace(/-ask$/, '').split('-')
  const filter = part === 'up' || part === 'down' ? part : 'all'
  if (first === 'investments' && HOLDING_DEFS.some((h) => h.id === part)) {
    return { page: 'holding', holding: part, filter: 'all', asking }
  }
  const missing =
    !Object.keys(PAGE_TITLE).includes(first) ||
    first === 'holding' ||
    (first === 'nifty' && !getNifty()) ||
    (first === 'sip' && getSips().length === 0)
  return missing ? { ...HOME, asking } : { page: first as Page, filter, asking }
}

/** Kept in the browser's own history entry, so Back still has names after a reload. */
interface Entry {
  stack: Screen[]
  /** How many of our own entries are behind this one. */
  depth: number
}

function current(): Entry {
  const s = window.history.state as Entry | null
  return s && Array.isArray(s.stack) && s.stack.length > 0 ? s : { stack: [parse(window.location.hash)], depth: 0 }
}

/** A real history: the Back button, the address bar and a phone's back gesture all agree. */
export function useNav() {
  const [entry, setEntry] = useState<Entry>(current)
  const ref = useRef(entry)
  /** Where each page was scrolled, by depth, so Back returns to the same place. */
  const scrolls = useRef<number[]>([])
  /** Scroll position just before a change. Read early, because reading it later forces a layout. */
  const wasAt = useRef(0)
  /** How we got here; null on first load. */
  const [moved, setMoved] = useState<'push' | 'pop' | null>(null)

  const show = useCallback((e: Entry, how: 'push' | 'pop') => {
    ref.current = e
    setEntry(e)
    setMoved(how)
  }, [])

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    window.history.replaceState(ref.current, '')
    const onPop = () => {
      wasAt.current = scrolls.current[ref.current.depth] = window.scrollY
      let e = window.history.state as Entry | null
      // No state means the address was typed or edited by hand.
      if (!e?.stack) {
        e = { stack: [...ref.current.stack, parse(window.location.hash)], depth: ref.current.depth + 1 }
        scrolls.current.length = e.depth
        window.history.replaceState(e, '')
      }
      show(e, 'pop')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [show])

  useLayoutEffect(() => {
    if (!moved) return
    const top = moved === 'pop' ? (scrolls.current[entry.depth] ?? 0) : 0
    if (top !== wasAt.current) window.scrollTo({ top })
    wasAt.current = top
  }, [entry, moved])

  const push = useCallback(
    (s: Screen) => {
      const { stack, depth } = ref.current
      wasAt.current = scrolls.current[depth] = window.scrollY
      scrolls.current.length = depth + 1
      const e = { stack: [...stack, s].slice(-30), depth: depth + 1 }
      window.history.pushState(e, '', hrefOf(s))
      show(e, 'push')
    },
    [show],
  )

  const cur = entry.stack[entry.stack.length - 1]
  const behind = entry.depth > 0 ? entry.stack[entry.stack.length - 2] : undefined
  /** Opened from a link: nothing is behind it, so Back leads to the page, then home. */
  const prev = behind ?? (cur.asking ? { ...cur, asking: false } : cur.page !== 'home' ? HOME : undefined)

  const back = useCallback(() => {
    const { stack, depth } = ref.current
    if (depth > 0) {
      window.history.back()
      return
    }
    wasAt.current = window.scrollY
    const now = stack[stack.length - 1]
    const to = now.asking ? { ...now, asking: false } : HOME
    const e = { stack: [to], depth: 0 }
    window.history.replaceState(e, '', hrefOf(to))
    show(e, 'pop')
  }, [show])

  const go = useCallback(
    ({ page, filter = 'all', holding }: Target) => {
      const now = ref.current.stack[ref.current.stack.length - 1]
      if (!now.asking && now.page === page && now.holding === holding && now.filter === filter) return
      push({ page, filter, holding, asking: false })
    },
    [push],
  )

  const startAsking = useCallback(() => {
    const now = ref.current.stack[ref.current.stack.length - 1]
    if (!now.asking) push({ ...now, asking: true })
  }, [push])

  return { cur, prev, moved, depth: entry.depth, go, back, startAsking }
}
