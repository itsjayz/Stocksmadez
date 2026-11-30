import { useState } from 'react'
import { byGeography, byKind, bySector, fmtMoney, fmtPct } from '@/lib/calc'
import { Card, Segmented, SectionHead } from '@/components/ui'

type By = 'sector' | 'geography' | 'kind'

const SHADES = ['#a592ff', '#8466ff', '#6a43ff', '#4200ff', '#3c14af', '#2e1f78', '#25194f']

export function Allocation({ detail }: { detail: 'simple' | 'standard' | 'detailed' }) {
  const [by, setBy] = useState<By>('sector')
  const slices = by === 'sector' ? bySector() : by === 'geography' ? byGeography() : byKind()

  return (
    <Card aria-labelledby="alloc-title">
      <SectionHead
        id="alloc-title"
        title="Where your money sits"
        hint={detail === 'simple' ? 'Spreading across different areas means one weak area hurts less.' : undefined}
        right={
          <Segmented
            value={by}
            onChange={setBy}
            label="Group by"
            size="sm"
            options={[
              { value: 'sector', label: 'Sector' },
              { value: 'geography', label: 'Country' },
              { value: 'kind', label: 'Type' },
            ]}
          />
        }
      />

      <div
        className="flex h-3 w-full overflow-hidden rounded-chip bg-bg"
        role="img"
        aria-label={`Allocation by ${by}: ${slices.map((s) => `${s.label} ${fmtPct(s.weight, 0)}`).join(', ')}`}
      >
        {slices.map((s, i) => (
          <div
            key={s.label}
            style={{ width: `${s.weight * 100}%`, background: SHADES[i % SHADES.length] }}
            className="border-r border-bg last:border-r-0"
          />
        ))}
      </div>

      <ul className="mt-4 space-y-2">
        {slices.map((s, i) => (
          <li key={s.label} className="flex items-center gap-3 text-sm">
            <span
              className="size-3 shrink-0 rounded-[3px]"
              style={{ background: SHADES[i % SHADES.length] }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate">{s.label}</span>
            {detail !== 'simple' && <span className="num text-mute">{fmtMoney(s.value)}</span>}
            <span className="num w-12 text-right font-medium">{fmtPct(s.weight, 0)}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
