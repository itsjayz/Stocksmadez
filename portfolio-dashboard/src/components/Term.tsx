import * as Tooltip from '@radix-ui/react-tooltip'
import { Info } from 'lucide-react'
import { useState, type ReactNode } from 'react'

/**
 * Inline term with a plain-language explanation on hover, focus or tap.
 * The box is 24px tall and its tap area 44px. Own file, so pages without terms
 * do not load the tooltip code.
 */
export function Term({ children, tip }: { children: ReactNode; tip: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Tooltip.Provider>
      <Tooltip.Root delayDuration={150} open={open} onOpenChange={setOpen}>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            // Radix closes on press, so a tap would never open it. preventDefault switches that off.
            onPointerDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.preventDefault()
              setOpen(true)
            }}
            className="relative inline-flex min-h-6 cursor-help items-center gap-1 rounded-chip text-left text-inherit underline decoration-faint decoration-dotted underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] hover:text-ink"
          >
            {children}
            <Info className="size-3 shrink-0 text-faint" aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            sideOffset={6}
            collisionPadding={12}
            className="z-50 max-w-xs rounded-inner border border-line-strong bg-card-2 px-3 py-2 text-sm leading-snug text-ink shadow-[0_5px_20px_#00000040]"
          >
            {tip}
            <Tooltip.Arrow className="fill-line-strong" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
