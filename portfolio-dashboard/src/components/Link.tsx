import { createContext, useContext, type ComponentProps, type MouseEvent } from 'react'
import { hrefOf, type Target } from '@/hooks/useNav'

export const NavContext = createContext<(to: Target) => void>(() => {})

/** A plain click stays in the app. Ctrl, Cmd, Shift and middle click keep their browser meaning. */
export const isPlainClick = (e: MouseEvent) =>
  !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/** A real link, so it can be opened in a new tab, bookmarked or shared. */
export function Link({ to, onClick, ...rest }: Omit<ComponentProps<'a'>, 'href'> & { to: Target }) {
  const go = useContext(NavContext)
  return (
    <a
      {...rest}
      href={hrefOf(to)}
      onClick={(e) => {
        if (!isPlainClick(e)) return
        e.preventDefault()
        onClick?.(e)
        go(to)
      }}
    />
  )
}
