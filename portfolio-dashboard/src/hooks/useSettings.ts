import { useCallback, useEffect, useState } from 'react'
import type { RangeKey } from '@/lib/calc'

export type Detail = 'simple' | 'standard' | 'detailed'
export type ViewMode = 'graph' | 'numbers'
export type Purpose = 'security' | 'growth' | 'control'

export interface Settings {
  onboarded: boolean
  purposes: Purpose[]
  detail: Detail
  range: RangeKey
  showBenchmark: boolean
  /** Graph or numbers, wherever both exist. */
  view: ViewMode
  /** Time range on investment graphs. */
  holdingRange: RangeKey
  /** Show graphs inside AI answers. */
  chatGraph: boolean
}

const KEY = 'portfolio-settings-v1'

/** Defaults are the aspiring-investor experience (Persona A). */
export const DEFAULTS: Settings = {
  onboarded: false,
  purposes: [],
  detail: 'simple',
  range: '1Y',
  showBenchmark: true,
  view: 'graph',
  holdingRange: '1Y',
  chatGraph: false,
}

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULTS
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) }
  } catch {
    return DEFAULTS
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      /* storage unavailable: settings last for this visit only */
    }
  }, [settings])

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const reset = useCallback(() => setSettings(DEFAULTS), [])

  return { settings, update, reset }
}

/** Density follows the detail setting. */
export function densityFor(detail: Detail): 'spacious' | 'compact' | 'dense' {
  return detail === 'simple' ? 'spacious' : detail === 'standard' ? 'compact' : 'dense'
}
