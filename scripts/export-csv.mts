/**
 * Генерирует тот же CSV, что кнопка «Экспорт в CSV» в UI.
 * Запуск: npx tsx scripts/export-csv.mts
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MOCK_ORDERS } from '../src/data/mockOrders.ts'
import { formatDateOnly, formatNumber } from '../src/utils/format.ts'
import { remainingDebt } from '../src/utils/metrics.ts'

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

const BOM = '\uFEFF'
const rows = MOCK_ORDERS.map((o) =>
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
  ].join(';'),
)

const csv = BOM + [HEADERS.join(';'), ...rows].join('\n')
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'delivery')
mkdirSync(outDir, { recursive: true })
const today = new Date().toISOString().slice(0, 10)
const outPath = join(outDir, `orders_${today}.csv`)
writeFileSync(outPath, csv, 'utf8')
console.log(`CSV written: ${outPath}`)
console.log(`bytes: ${Buffer.byteLength(csv, 'utf8')}`)
console.log(`bom: ${csv.charCodeAt(0) === 0xfeff}`)
console.log(`rows: ${MOCK_ORDERS.length}`)
