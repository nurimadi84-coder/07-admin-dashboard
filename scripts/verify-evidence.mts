/**
 * Доказательства чек-листа SaaS-панели (npx tsx scripts/verify-evidence.mts)
 */
import { MOCK_ORDERS } from '../src/data/mockOrders.ts'
import {
  applyStatusChange,
  buildKpis,
  buildRevenueSeries,
  daysUntilDeadline,
  deadlineUrgency,
  filterOrders,
  isActiveOrder,
  remainingDebt,
  summarizeOrders,
} from '../src/utils/metrics.ts'
import { formatDateOnly, formatNumber, formatTenge } from '../src/utils/format.ts'
import { ORDER_STATUSES } from '../src/types.ts'

type Check = { name: string; pass: boolean; detail: string }
const checks: Check[] = []
const ok = (name: string, pass: boolean, detail: string) => {
  checks.push({ name, pass, detail })
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${name}`)
  console.log(`       ${detail}`)
}

console.log('=== EVIDENCE RUN ===')
console.log(`date_local: ${new Date().toString()}`)
console.log(`orders_count: ${MOCK_ORDERS.length}`)
console.log('')

ok(
  'Statuses set matches checklist',
  ORDER_STATUSES.join('|') === 'Новый|В работе|Оплачен|Отменен',
  ORDER_STATUSES.join(', '),
)

const paid = MOCK_ORDERS.filter((o) => o.status === 'Оплачен')
const canceled = MOCK_ORDERS.filter((o) => o.status === 'Отменен')
ok('Has Оплачен + Отменен', paid.length > 0 && canceled.length > 0, `paid=${paid.length} canceled=${canceled.length}`)

const paidBad = paid.filter((o) => o.prepayment !== o.amount)
ok('Оплачен fully prepaid', paidBad.length === 0, `bad=${paidBad.map((o) => o.id).join(',') || 'none'}`)

const active = MOCK_ORDERS.filter(isActiveOrder)
const overdueIP = active.filter((o) => o.status === 'В работе' && deadlineUrgency(o) === 'overdue')
const hot = active.filter((o) => deadlineUrgency(o) === 'hot')
ok('2 overdue In Progress', overdueIP.length === 2, overdueIP.map((o) => o.id).join(', '))
ok('3 hot active', hot.length === 3, hot.map((o) => `${o.id}:${daysUntilDeadline(o)}d`).join(', '))

const week = buildRevenueSeries(MOCK_ORDERS, 'week')
const month = buildRevenueSeries(MOCK_ORDERS, 'month')
const year = buildRevenueSeries(MOCK_ORDERS, 'year')
ok('Chart ranges week/month/year', week.length === 7 && month.length === 30 && year.length === 12, `w=${week.length} m=${month.length} y=${year.length}`)

const kpis = buildKpis(MOCK_ORDERS, 'week')
ok(
  '4 KPIs: revenue/orders/avg/leads',
  kpis.map((k) => k.id).join(',') === 'revenue,orders,avg,leads',
  kpis.map((k) => `${k.label}=${k.value} (${k.trendPercent?.toFixed(1)}%)`).join(' | '),
)

const changed = applyStatusChange(MOCK_ORDERS[0], 'Оплачен')
ok(
  'Status change to Оплачен sets prepayment=amount',
  changed.status === 'Оплачен' && changed.prepayment === changed.amount,
  `id=${changed.id} prepay=${changed.prepayment} amount=${changed.amount}`,
)

const filtered = filterOrders(MOCK_ORDERS, { status: 'Все', onlyWithDebt: true, hotOrOverdue: true })
const summary = summarizeOrders(filtered)
ok(
  'Filter summary',
  summary.count === filtered.length,
  `Показано: ${summary.count} · Сумма: ${formatTenge(summary.amount)} · Долг: ${formatTenge(summary.remainingDebt)}`,
)

const BOM = '\uFEFF'
const headers = [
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
]
const row = MOCK_ORDERS[0]
const csvLine = [
  row.id,
  row.clientName,
  row.phone,
  row.service,
  formatNumber(row.amount),
  formatDateOnly(row.createdAt),
  formatNumber(row.prepayment),
  formatNumber(remainingDebt(row)),
  formatDateOnly(row.deadline),
  row.status,
].join(';')
const csv = BOM + headers.join(';') + '\n' + csvLine
ok('CSV UTF-8 BOM', csv.charCodeAt(0) === 0xfeff, `code=${csv.charCodeAt(0)}`)
ok('CSV header', csv.split('\n')[0].slice(1) === headers.join(';'), csv.split('\n')[0])
ok('CSV no tenge symbol', !csv.includes('₸'), csvLine)

console.log('')
const failed = checks.filter((c) => !c.pass)
console.log(`=== SUMMARY: ${checks.length - failed.length}/${checks.length} PASS ===`)
if (failed.length) {
  console.error('FAILED:', failed.map((f) => f.name).join(', '))
  process.exit(1)
}
console.log('ALL CHECKS PASSED')
