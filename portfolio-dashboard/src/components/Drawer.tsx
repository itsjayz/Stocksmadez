import * as Dialog from '@radix-ui/react-dialog'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { UserRound, X } from 'lucide-react'
import { useRef, useState, type RefObject } from 'react'
import { Link } from '@/components/Link'
import { Segmented } from '@/components/ui'
import type { Detail, Purpose, Settings } from '@/hooks/useSettings'
import { getNifty, getSips } from '@/lib/calc'
import { PAGE_TITLE, type Page } from '@/lib/pages'
import { cn } from '@/lib/utils'

const PURPOSES: Array<{ value: Purpose; label: string }> = [
  { value: 'security', label: 'Security' },
  { value: 'growth', label: 'Growth' },
  { value: 'control', label: 'Tracking performance' },
]

const PAGES: Page[] = [
  'home',
  'investments',
  ...(getSips().length > 0 ? (['sip'] as Page[]) : []),
  ...(getNifty() ? (['nifty'] as Page[]) : []),
  'chart',
  'allocation',
  'goals',
  'best',
  'profit',
  'loss',
  'activity',
  'metrics',
]

/** The profile panel. Loaded the first time it is needed. */
export default function Drawer({
  page,
  settings,
  update,
  reset,
  open,
  onOpenChange,
  trigger,
}: {
  page: Page
  settings: Settings
  update: (p: Partial<Settings>) => void
  reset: () => void
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: RefObject<HTMLButtonElement | null>
}) {
  /** What the settings were before a reset, until something else changes. */
  const [before, setBefore] = useState<Settings | null>(null)
  const left = useRef(false)
  const change = (p: Partial<Settings>) => {
    setBefore(null)
    update(p)
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        if (!o) setBefore(null)
        onOpenChange(o)
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60" />
        <Dialog.Content
          aria-describedby="menu-note"
          onOpenAutoFocus={() => {
            left.current = false
          }}
          // To the new page after choosing one, otherwise back to the button.
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            const to = left.current ? document.querySelector<HTMLElement>('main h1') : trigger.current
            to?.focus({ preventScroll: true })
          }}
          className="fixed inset-y-0 left-0 z-50 flex w-[min(340px,88vw)] flex-col gap-6 overflow-y-auto overscroll-contain border-r border-line bg-card p-5 outline-none"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-card-2" aria-hidden="true">
                <UserRound className="size-5" />
              </span>
              <div>
                <Dialog.Title className="text-base font-semibold tracking-tight">Your profile</Dialog.Title>
                <p className="text-sm text-mute">Mock account</p>
              </div>
            </div>
            <Dialog.Close
              aria-label="Close profile"
              className="grid size-9 shrink-0 place-items-center rounded-inner text-mute hover:bg-card-2 hover:text-ink"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>

          <nav aria-label="Pages">
            <ul>
              {PAGES.map((p) => (
                <li key={p}>
                  <Link
                    to={{ page: p }}
                    aria-current={p === page ? 'page' : undefined}
                    onClick={() => {
                      left.current = true
                      onOpenChange(false)
                    }}
                    className={cn(
                      'block w-full rounded-inner px-3 py-2.5 text-left text-base transition-colors hover:bg-card-2',
                      p === page ? 'bg-card-2 text-ink' : 'text-mute hover:text-ink',
                    )}
                  >
                    {PAGE_TITLE[p]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="border-t border-line pt-6">
            <p className="mb-2 text-sm font-medium">What is this money for?</p>
            <ToggleGroup.Root
              type="multiple"
              value={settings.purposes}
              onValueChange={(v) => change({ purposes: v as Purpose[], onboarded: true })}
              aria-label="What is this money for? Choose any"
              className="flex flex-wrap gap-2"
            >
              {PURPOSES.map((p) => (
                <ToggleGroup.Item
                  key={p.value}
                  value={p.value}
                  className="rounded-inner border border-line px-3 py-1.5 text-sm text-mute transition-colors hover:text-ink data-[state=on]:border-line-strong data-[state=on]:bg-card-2 data-[state=on]:text-ink"
                >
                  {p.label}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
            <p className="mt-2 text-xs text-faint">Choose any, or none.</p>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium">How much detail do you want?</p>
            <Segmented<Detail>
              value={settings.detail}
              onChange={(detail) => change({ detail, onboarded: true })}
              label="Detail level"
              options={[
                { value: 'simple', label: 'Simple' },
                { value: 'standard', label: 'Standard' },
                { value: 'detailed', label: 'Detailed' },
              ]}
            />
          </div>

          <p id="menu-note" className="text-xs leading-relaxed text-faint">
            These change how things are shown, never your numbers. Saved only in this browser.
          </p>
          <div className="flex flex-wrap items-baseline gap-x-3">
            {/* One button that changes its job, so keyboard focus stays on it. */}
            <button
              type="button"
              onClick={() => {
                if (before) {
                  change(before)
                } else {
                  setBefore(settings)
                  reset()
                }
              }}
              className="text-sm text-mute underline-offset-2 hover:text-ink hover:underline"
            >
              {before ? 'Undo' : 'Reset to defaults'}
            </button>
            <p role="status" className="text-sm text-faint">
              {before && 'Settings are back to defaults.'}
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
