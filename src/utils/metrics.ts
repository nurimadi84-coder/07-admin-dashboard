import type {
  DeadlineUrgency,
  FilterSummary,
  KpiCard,
  Order,
  OrderFilters,
  Period,
  RevenuePoint,
} from '../types'
import {
  addDays,
  formatDateShort,
  formatTenge,
  parseIsoDate,
  startOfDay,
  toIsoDate,
} from './format'

const WEEKDAY_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] as const
const MONTH_SHORT = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
] as const
const HOT_DAYS = 3

export function remainingDebt(order: Order): number {
  return Math.max(0, order.amount - order.prepayment)
}

export function isActiveOrder(order: Order): boolean {
  return order.status === 'Новый' || order.status === 'В работе'
}

export function applyStatusChange(order: Order, status: Order['status']): Order {
  const next: Order = { ...order, status }
  if (status === 'Оплачен') {
    next.prepayment = order.amount
  }
  return next
}

export function daysUntilDeadline(order: Order, today = startOfDay(new Date())): number {
  const deadline = parseIsoDate(order.deadline)
  return Math.round((deadline.getTime() - today.getTime()) / 86_400_000)
}

export function deadlineUrgency(
  order: Order,
  today = startOfDay(new Date()),
): DeadlineUrgency {
  if (!isActiveOrder(order)) return 'ok'
  const days = daysUntilDeadline(order, today)
  if (days < 0) return 'overdue'
  if (days <= HOT_DAYS) return 'hot'
  return 'ok'
}

export function isHotOrOverdue(order: Order, today = startOfDay(new Date())): boolean {
  const urgency = deadlineUrgency(order, today)
  return urgency === 'overdue' || urgency === 'hot'
}

export function filterOrders(orders: Order[], filters: OrderFilters): Order[] {
  return orders.filter((order) => {
    if (filters.status !== 'Все' && order.status !== filters.status) return false
    if (filters.onlyWithDebt && remainingDebt(order) <= 0) return false
    if (filters.hotOrOverdue && !isHotOrOverdue(order)) return false
    return true
  })
}

export function latestOrders(orders: Order[], limit = 10): Order[] {
  return [...orders]
    .sort(
      (a, b) =>
        parseIsoDate(b.createdAt).getTime() - parseIsoDate(a.createdAt).getTime(),
    )
    .slice(0, limit)
}

export function summarizeOrders(orders: Order[]): FilterSummary {
  return orders.reduce<FilterSummary>(
    (acc, order) => {
      acc.count += 1
      acc.amount += order.amount
      acc.prepayment += order.prepayment
      acc.remainingDebt += remainingDebt(order)
      return acc
    },
    { count: 0, amount: 0, prepayment: 0, remainingDebt: 0 },
  )
}

function inRange(order: Order, from: Date, to: Date): boolean {
  const t = parseIsoDate(order.createdAt).getTime()
  return t >= from.getTime() && t < to.getTime()
}

function startOfMonth(date: Date): Date {
  return startOfDay(new Date(date.getFullYear(), date.getMonth(), 1))
}

function addMonths(date: Date, months: number): Date {
  return startOfMonth(new Date(date.getFullYear(), date.getMonth() + months, 1))
}

function periodBounds(period: Period, anchor = new Date()) {
  const end = addDays(startOfDay(anchor), 1)

  if (period === 'year') {
    const currentMonth = startOfMonth(anchor)
    const start = addMonths(currentMonth, -11)
    const prevEnd = start
    const prevStart = addMonths(prevEnd, -12)
    return { start, end: addMonths(currentMonth, 1), prevStart, prevEnd, days: 0, period }
  }

  const days = period === 'week' ? 7 : 30
  const start = addDays(end, -days)
  const prevEnd = start
  const prevStart = addDays(prevEnd, -days)
  return { start, end, prevStart, prevEnd, days, period }
}

function sumAmount(orders: Order[]): number {
  return orders.reduce((s, o) => s + o.amount, 0)
}

function sumPrepayment(orders: Order[]): number {
  return orders.reduce((s, o) => s + o.prepayment, 0)
}

function countNewLeads(orders: Order[]): number {
  return orders.filter((o) => o.status === 'Новый').length
}

function trendPercent(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100
  return ((current - previous) / previous) * 100
}

function trendLabelFor(period: Period): string {
  if (period === 'week') return 'vs прошл. неделя'
  if (period === 'month') return 'vs прошл. месяц'
  return 'vs прошл. год'
}

export function buildKpis(orders: Order[], period: Period): KpiCard[] {
  const { start, end, prevStart, prevEnd } = periodBounds(period)
  const current = orders.filter((o) => inRange(o, start, end))
  const previous = orders.filter((o) => inRange(o, prevStart, prevEnd))

  const rev = sumAmount(current)
  const prevRev = sumAmount(previous)
  const advances = sumPrepayment(current)
  const count = current.length
  const prevCount = previous.length
  const avg = count ? rev / count : 0
  const prevAvg = prevCount ? prevRev / prevCount : 0
  const leads = countNewLeads(current)
  const prevLeads = countNewLeads(previous)

  const trendLabel = trendLabelFor(period)

  return [
    {
      id: 'revenue',
      label: 'Выручка',
      value: formatTenge(rev),
      trendPercent: trendPercent(rev, prevRev),
      trendLabel,
      note: `Получено авансами: ${formatTenge(advances)}`,
    },
    {
      id: 'orders',
      label: 'Число заказов',
      value: String(count),
      trendPercent: trendPercent(count, prevCount),
      trendLabel,
    },
    {
      id: 'avg',
      label: 'Средний чек',
      value: formatTenge(avg),
      trendPercent: trendPercent(avg, prevAvg),
      trendLabel,
    },
    {
      id: 'leads',
      label: 'Новые лиды',
      value: String(leads),
      trendPercent: trendPercent(leads, prevLeads),
      trendLabel,
      note: 'заявки со статусом «Новый»',
    },
  ]
}

export function buildRevenueSeries(orders: Order[], period: Period): RevenuePoint[] {
  if (period === 'year') {
    const anchor = startOfMonth(new Date())
    const points: RevenuePoint[] = []
    for (let i = 0; i < 12; i++) {
      const monthStart = addMonths(anchor, -11 + i)
      const monthEnd = addMonths(monthStart, 1)
      const dayOrders = orders.filter((o) => inRange(o, monthStart, monthEnd))
      points.push({
        label: MONTH_SHORT[monthStart.getMonth()],
        date: toIsoDate(monthStart),
        revenue: sumAmount(dayOrders),
      })
    }
    return points
  }

  const { start, days } = periodBounds(period)
  const points: RevenuePoint[] = []

  for (let i = 0; i < days; i++) {
    const dayStart = addDays(start, i)
    const dayEnd = addDays(dayStart, 1)
    const dayOrders = orders.filter((o) => inRange(o, dayStart, dayEnd))
    const revenue = sumAmount(dayOrders)
    const iso = dayStart.toISOString()

    if (period === 'week') {
      points.push({
        label: WEEKDAY_SHORT[dayStart.getDay()],
        date: iso,
        revenue,
      })
    } else {
      points.push({
        label: formatDateShort(iso),
        date: iso,
        revenue,
      })
    }
  }

  return points
}
