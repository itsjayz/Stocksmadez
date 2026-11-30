import { SUGGESTIONS, type Suggestion } from '@/lib/ai'
import { getPeriodChange } from '@/lib/calc'
import { TASK_LABEL } from '@/lib/tasks'
import type { Detail, Purpose } from '@/hooks/useSettings'

/** One assistant, three motivations, two ways of working. */
export type UserType = 'aspiring' | 'family' | 'experienced'
export type Mode = 'chat' | 'tasks'

/**
 * From what the user said the money is for, never from age. The first choice
 * leads when there are several. These names never appear in the interface.
 */
export function userType(purposes: Purpose[], detail: Detail): UserType {
  if (purposes[0] === 'security') return 'family'
  if (purposes[0] === 'control') return 'experienced'
  if (purposes[0] === 'growth') return 'aspiring'
  return detail === 'detailed' ? 'experienced' : 'aspiring'
}

export const COPY: Record<UserType, { headline: string; description: string }> = {
  aspiring: {
    headline: 'Grow with confidence.',
    description: 'Track wealth growth and build investing knowledge.',
  },
  family: {
    headline: 'Stay close to your financial goals.',
    description: 'Monitor progress and understand long-term financial security.',
  },
  experienced: {
    headline: 'Go beyond the numbers.',
    description: 'Analyse performance, allocation and risk exposure.',
  },
}

const CHAT: Record<UserType, string[]> = {
  aspiring: ['beginner', 'drop', 'sector'],
  family: ['goals', 'liquidity', 'risk'],
  experienced: ['sector', 'drop', 'best'],
}

const TASKS: Record<UserType, string[]> = {
  aspiring: ['weekly', 'holdings', 'allocation'],
  family: ['goals', 'access', 'weekly'],
  experienced: ['compare', 'allocation', 'risk'],
}

/**
 * Prompts for this user, most relevant first. They follow the portfolio too:
 * loss leads when there is one, and nobody is asked about a drop that did not happen.
 */
export function promptsFor(type: UserType, mode: Mode): Suggestion[] {
  if (mode === 'tasks') {
    const ids = [...new Set([...TASKS[type], ...Object.keys(TASK_LABEL)])]
    return ids.map((id) => ({ id, label: TASK_LABEL[id] }))
  }
  const dropped = getPeriodChange('1W').marketChange < 0
  const has = (id: string) => SUGGESTIONS.some((s) => s.id === id)
  const ids = [...new Set([...(has('loss') ? ['loss'] : []), ...CHAT[type], ...SUGGESTIONS.map((s) => s.id)])]
  return ids.filter((id) => has(id) && (id !== 'drop' || dropped)).map((id) => SUGGESTIONS.find((s) => s.id === id)!)
}
