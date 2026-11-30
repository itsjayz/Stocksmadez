import { UserRound } from 'lucide-react'
import { Suspense, lazy, useRef, useState } from 'react'
import type { Settings } from '@/hooks/useSettings'
import type { Page } from '@/lib/pages'

const load = () => import('@/components/Drawer')
const Drawer = lazy(load)

/** The profile button in the rail. Everything that is not on the home screen lives behind it. */
export function Menu({
  page,
  settings,
  update,
  reset,
}: {
  page: Page
  settings: Settings
  update: (p: Partial<Settings>) => void
  reset: () => void
}) {
  const [open, setOpen] = useState(false)
  const [needed, setNeeded] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Open your profile"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Your profile"
        onPointerEnter={() => void load()}
        onFocus={() => void load()}
        onClick={() => {
          setNeeded(true)
          setOpen(true)
        }}
        className="grid size-11 place-items-center rounded-full bg-card-2 text-ink transition-colors hover:bg-line"
      >
        <UserRound className="size-5" aria-hidden="true" />
      </button>
      {needed && (
        <Suspense fallback={null}>
          <Drawer
            page={page}
            settings={settings}
            update={update}
            reset={reset}
            open={open}
            onOpenChange={setOpen}
            trigger={trigger}
          />
        </Suspense>
      )}
    </>
  )
}
