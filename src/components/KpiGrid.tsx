import type { KpiCard } from '../types'
import { formatPercent } from '../utils/format'

interface KpiGridProps {
  cards: KpiCard[]
}

export function KpiGrid({ cards }: KpiGridProps) {
  return (
    <section className="kpi-grid" aria-label="Ключевые метрики">
      {cards.map((card) => {
        const hasTrend = card.trendPercent !== null
        const direction = !hasTrend
          ? 'flat'
          : card.trendPercent! > 0
            ? 'up'
            : card.trendPercent! < 0
              ? 'down'
              : 'flat'
        const arrow = direction === 'up' ? '↑' : direction === 'down' ? '↓' : '→'

        return (
          <article key={card.id} className="kpi-card">
            <p className="kpi-card__label">{card.label}</p>
            <p className="kpi-card__value">{card.value}</p>
            {card.note ? <p className="kpi-card__note">{card.note}</p> : null}
            {hasTrend ? (
              <p className={`kpi-card__trend kpi-card__trend--${direction}`}>
                <span aria-hidden="true">{arrow}</span>{' '}
                {formatPercent(card.trendPercent!)}
                <span className="kpi-card__trend-label">{card.trendLabel}</span>
              </p>
            ) : null}
          </article>
        )
      })}
    </section>
  )
}
