import type { Period } from '../types'

interface PeriodToggleProps {
  value: Period
  onChange: (period: Period) => void
}

const OPTIONS: { id: Period; label: string }[] = [
  { id: 'week', label: 'Неделя' },
  { id: 'month', label: 'Месяц' },
  { id: 'year', label: 'Год' },
]

export function PeriodToggle({ value, onChange }: PeriodToggleProps) {
  return (
    <div className="period-toggle" role="group" aria-label="Период">
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={value === opt.id ? 'is-active' : undefined}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
