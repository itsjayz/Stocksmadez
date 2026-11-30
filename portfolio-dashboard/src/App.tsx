import { ArrowLeft, SquarePen } from 'lucide-react'
import { LazyMotion, MotionConfig } from 'motion/react'
import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Ask } from '@/components/Ask'
import type { GraphPrefs } from '@/components/HoldingView'
import { Home } from '@/components/Home'
import { NavContext } from '@/components/Link'
import { Menu } from '@/components/Menu'
import { Frameless } from '@/components/ui'
import { useAssistant } from '@/hooks/useAssistant'
import { hrefOf, titleOf, useNav, type Target } from '@/hooks/useNav'
import { densityFor, useSettings } from '@/hooks/useSettings'
import { LOSS_QUESTION } from '@/lib/ai'
import { POSITIONS, getNifty } from '@/lib/calc'
import type { Page } from '@/lib/pages'
import { cn } from '@/lib/utils'

/* Each topic is its own file, fetched when needed and warmed up once home is idle. */
const load = {
  allocation: () => import('@/components/Allocation'),
  analyse: () => import('@/components/Analyse'),
  goals: () => import('@/components/Goals'),
  holding: () => import('@/components/HoldingView'),
  investments: () => import('@/components/Investments'),
  profit: () => import('@/components/Profit'),
  worth: () => import('@/components/Worth'),
}
const Allocation = lazy(() => load.allocation().then((x) => ({ default: x.Allocation })))
const Analyse = lazy(() => load.analyse().then((x) => ({ default: x.Analyse })))
const Goals = lazy(() => load.goals().then((x) => ({ default: x.Goals })))
const HoldingView = lazy(() => load.holding().then((x) => ({ default: x.HoldingView })))
const BestPage = lazy(() => load.holding().then((x) => ({ default: x.BestPage })))
const LossPage = lazy(() => load.holding().then((x) => ({ default: x.LossPage })))
const Investments = lazy(() => load.investments().then((x) => ({ default: x.Investments })))
const SipPage = lazy(() => load.investments().then((x) => ({ default: x.SipPage })))
const ProfitPage = lazy(() => load.profit().then((x) => ({ default: x.ProfitPage })))
const ActivityPage = lazy(() => load.profit().then((x) => ({ default: x.ActivityPage })))
const WorthPage = lazy(() => load.worth().then((x) => ({ default: x.WorthPage })))

const motionFeatures = () => import('@/lib/motion-features').then((x) => x.default)

export default function App() {
  const { settings, update, reset } = useSettings()
  const assistant = useAssistant()
  const { cur, prev, moved, depth, go, back, startAsking } = useNav()
  /** Where the visual emphasis sits: the data by default, the AI once touched. */
  const { page, filter, asking } = cur
  /** Spoken when the screen changes without focus landing on its title. */
  const [said, setSaid] = useState('')
  /** The link used to leave each screen, so Back can return focus to it. */
  const leftBy = useRef<string[]>([])

  const { detail, range, purposes } = settings
  const home = page === 'home'
  const prefs: GraphPrefs = {
    view: settings.view,
    onView: (view) => update({ view }),
    range: settings.holdingRange,
    onRange: (holdingRange) => update({ holdingRange }),
  }
  const nifty = getNifty()
  const held = POSITIONS.find((p) => p.def.id === cur.holding)

  const navigate = useCallback(
    (to: Target) => {
      leftBy.current[depth] = hrefOf(to)
      go(to)
    },
    [depth, go],
  )

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 800))
    idle(() => Object.values(load).forEach((fn) => void fn()))
  }, [])

  useEffect(() => {
    document.title = `${asking ? 'Ask your AI' : home ? 'Your portfolio' : titleOf(cur)} · mock-data prototype`
  }, [cur, asking, home])

  // A new screen takes the focus, so keyboard and screen reader users arrive with it.
  useEffect(() => {
    if (!moved) return
    if (cur.asking) {
      const section = document.getElementById('assistant')
      if (!section?.contains(document.activeElement)) section?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
      setSaid('Ask your AI is open. Press Escape to go back.')
      // Short screens scroll, so bring the box into view once it has settled.
      const t = window.setTimeout(() => document.getElementById('ask')?.scrollIntoView({ block: 'nearest' }), 450)
      return () => window.clearTimeout(t)
    }
    const href = moved === 'pop' ? leftBy.current[depth] : undefined
    const origin = href && document.querySelector<HTMLElement>(`main a[href="${CSS.escape(href)}"]`)
    const target = origin || document.querySelector<HTMLElement>('main h1')
    target?.focus({ preventScroll: true })
    setSaid(origin ? `Back to ${titleOf(cur)}` : '')
  }, [cur, moved, depth])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || document.querySelector('[role=dialog]')) return
      // Leaves the AI from anywhere on the screen, not only from inside the chat box.
      if (e.key === 'Escape' && asking) {
        e.preventDefault()
        back()
      }
      // "/" jumps to the Ask bar from anywhere, as in most search and chat tools.
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !(e.target as HTMLElement).closest('input,select,textarea')) {
        e.preventDefault()
        document.getElementById('ask')?.focus()
        startAsking()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [asking, back, startAsking])

  const pages: Record<Exclude<Page, 'home'>, () => ReactNode> = {
    investments: () => <Investments key={`${filter}-${detail}`} detail={detail} initial={filter} />,
    holding: () => held && <HoldingView p={held} prefs={prefs} />,
    best: () => <BestPage prefs={prefs} />,
    loss: () => <LossPage prefs={prefs} />,
    profit: () => <ProfitPage view={settings.view} onView={prefs.onView} />,
    activity: () => <ActivityPage />,
    sip: () => <SipPage />,
    nifty: () => nifty && <HoldingView p={nifty} prefs={prefs} />,
    chart: () => <WorthPage view={settings.view} onView={prefs.onView} range={range} onRange={(r) => update({ range: r })} />,
    allocation: () => <Allocation detail={detail} />,
    goals: () => <Goals detail={detail} />,
    metrics: () => <Analyse range={range} onRange={(r) => update({ range: r })} />,
  }

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={motionFeatures} strict>
        <NavContext.Provider value={navigate}>
          <a
            href="#main"
            onClick={(e) => {
              // The address holds the page, so move focus without changing it.
              e.preventDefault()
              document.getElementById('main')?.focus()
            }}
            className="sr-only z-50 rounded-inner bg-card-2 px-4 py-3 text-sm focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
          >
            Skip to content
          </a>
          <p role="status" className="sr-only">
            {said}
          </p>
          <div
            data-density={densityFor(detail)}
            className={cn('isolate flex min-h-dvh flex-col sm:flex-row', asking && 'tall:h-dvh tall:overflow-hidden')}
          >
            {/* Rail: your profile, and back on phones. */}
            <header className="flex shrink-0 items-center justify-between px-3 pt-3 sm:sticky sm:top-0 sm:h-dvh sm:w-[76px] sm:flex-col sm:border-r sm:border-line sm:px-0 sm:py-5">
              <Menu page={page} settings={settings} update={update} reset={reset} />
              {prev && <BackButton to={titleOf(prev)} onClick={back} className="mr-auto ml-3 sm:hidden" />}
              {asking && assistant.messages.length > 0 && (
                <button
                  type="button"
                  onClick={assistant.newChat}
                  aria-label="New chat"
                  title="New chat"
                  className="grid size-11 place-items-center rounded-inner text-mute transition-colors hover:bg-card-2 hover:text-ink"
                >
                  <SquarePen className="size-5" />
                </button>
              )}
            </header>

            <main
              id="main"
              tabIndex={-1}
              className={cn(
                'flex min-w-0 flex-1 flex-col px-4 outline-none sm:px-10',
                // Short or zoomed screens scroll as a page; tall ones keep the chat box in place.
                asking
                  ? 'overflow-x-clip pb-4 pt-3 tall:min-h-0 tall:overflow-y-auto sm:pb-8 sm:pt-6'
                  : 'overflow-clip pb-6 pt-4 sm:pb-12 sm:pt-6',
              )}
            >
              <div className="hidden h-9 shrink-0 items-center sm:mb-4 sm:flex">
                {prev && <BackButton to={titleOf(prev)} onClick={back} />}
              </div>
              {home || asking ? (
                <div className={cn('shrink-0', !asking && 'flex flex-1 flex-col justify-center')}>
                  <Home
                    go={navigate}
                    security={purposes.includes('security')}
                    small={asking}
                    onRestore={() => (prev?.page === 'home' && !prev.asking ? back() : go({ page: 'home' }))}
                    onAskLoss={() => {
                      startAsking()
                      assistant.ask(LOSS_QUESTION, 'loss')
                    }}
                  />
                </div>
              ) : (
                <div className="mx-auto w-full max-w-[920px] flex-1 pb-28">
                  <h1 tabIndex={-1} className="mb-8 text-[28px] font-semibold tracking-tight outline-none">
                    {titleOf(cur)}
                  </h1>
                  <Frameless hideTitle={page !== 'metrics'}>
                    <Suspense fallback={<p className="min-h-[60vh] text-sm text-faint">Loading…</p>}>
                      <div>{pages[page as Exclude<Page, 'home'>]()}</div>
                    </Suspense>
                  </Frameless>
                </div>
              )}

              <div
                className={cn(
                  asking
                    ? // Reaches the edges of main and clips there, so the glow adds no empty scrolling.
                      cn('-mx-4 -mb-4 flex flex-1 flex-col overflow-clip px-4 pb-4 pt-4 sm:-mx-10 sm:-mb-8 sm:px-10 sm:pb-8', assistant.messages.length > 0 && 'tall:min-h-0')
                    : home
                      ? 'pt-8 sm:pt-14'
                      : 'sticky bottom-0 bg-bg pb-6 pt-3 sm:-mb-12 sm:pb-8',
                )}
              >
                <Ask
                  assistant={assistant}
                  detail={detail}
                  purposes={purposes}
                  active={asking}
                  compact={!home && !asking}
                  graphs={settings.chatGraph}
                  onGraphs={(chatGraph) => update({ chatGraph })}
                  onActivate={startAsking}
                />
              </div>
            </main>
          </div>
        </NavContext.Provider>
      </LazyMotion>
    </MotionConfig>
  )
}

function BackButton({ to, onClick, className }: { to: string; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-card py-2 pl-3 pr-4 text-sm text-mute transition-colors hover:bg-card-2 hover:text-ink',
        className,
      )}
    >
      <ArrowLeft className="size-4" aria-hidden="true" /> Back to {to === 'Home' ? 'home' : to}
    </button>
  )
}
