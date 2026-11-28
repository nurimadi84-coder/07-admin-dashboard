import type { Order } from '../types'
import { formatDateOnly, formatNumber } from './format'
import { remainingDebt } from './metrics'

const HEADERS = [
  'ID',
  'Имя клиента',
  'Телефон',
  'Услуга',
  'Общая сумма',
  'Дата',
  'Предоплата',
  'Остаток долга',
  'Дедлайн',
  'Статус',
] as const

/** UTF-8 BOM + `;` — кириллица и автосумма чисел в Excel */
export function downloadOrdersCsv(orders: Order[], filename?: string): void {
  const BOM = '\uFEFF'
  const rows = orders.map((o) =>
    [
      o.id,
      o.clientName,
      o.phone,
      o.service,
      formatNumber(o.amount),
      formatDateOnly(o.createdAt),
      formatNumber(o.prepayment),
      formatNumber(remainingDebt(o)),
      formatDateOnly(o.deadline),
      o.status,
    ]
      .map(escapeCsvField)
      .join(';'),
  )

  const csv = BOM + [HEADERS.join(';'), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const today = new Date().toISOString().slice(0, 10)
  a.href = url
  a.download = filename ?? `orders_${today}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function escapeCsvField(value: string): string {
  if (/[;"\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}
