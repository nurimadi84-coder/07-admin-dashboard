export const ORDER_STATUSES = ['Новый', 'В работе', 'Оплачен', 'Отменен'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type StatusFilter = 'Все' | OrderStatus

export type Period = 'week' | 'month' | 'year'

export interface Order {
  id: string
  clientName: string
  phone: string
  service: string
  amount: number
  /** Внесённая предоплата: 0 <= prepayment <= amount */
  prepayment: number
  /** Дедлайн изготовления YYYY-MM-DD */
  deadline: string
  /** Дата оформления YYYY-MM-DD */
  createdAt: string
  status: OrderStatus
}

export interface OrderFilters {
  status: StatusFilter
  onlyWithDebt: boolean
  hotOrOverdue: boolean
}

export interface KpiCard {
  id: string
  label: string
  value: string
  trendPercent: number | null
  trendLabel: string
  note?: string
}

export interface RevenuePoint {
  label: string
  date: string
  revenue: number
}

export interface FilterSummary {
  count: number
  amount: number
  prepayment: number
  remainingDebt: number
}

export type DeadlineUrgency = 'overdue' | 'hot' | 'ok'
