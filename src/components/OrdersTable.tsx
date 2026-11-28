import {
  ORDER_STATUSES,
  type FilterSummary,
  type Order,
  type OrderStatus,
  type StatusFilter,
} from '../types'
import { downloadOrdersCsv } from '../utils/csv'
import {
  formatDateOnly,
  formatPaymentShare,
  formatTenge,
  telHref,
} from '../utils/format'
import { deadlineUrgency, remainingDebt } from '../utils/metrics'

const STATUS_FILTERS: StatusFilter[] = ['Все', ...ORDER_STATUSES]

const STATUS_CLASS: Record<OrderStatus, string> = {
  Новый: 'status-badge--new',
  'В работе': 'status-badge--progress',
  Оплачен: 'status-badge--paid',
  Отменен: 'status-badge--canceled',
}

interface OrdersTableProps {
  rows: Order[]
  filteredAll: Order[]
  summary: FilterSummary
  status: StatusFilter
  onlyWithDebt: boolean
  hotOrOverdue: boolean
  onFilterStatusChange: (status: StatusFilter) => void
  onOnlyWithDebtChange: (value: boolean) => void
  onHotOrOverdueChange: (value: boolean) => void
  onOrderStatusChange: (orderId: string, status: OrderStatus) => void
}

export function OrdersTable({
  rows,
  filteredAll,
  summary,
  status,
  onlyWithDebt,
  hotOrOverdue,
  onFilterStatusChange,
  onOnlyWithDebtChange,
  onHotOrOverdueChange,
  onOrderStatusChange,
}: OrdersTableProps) {
  return (
    <section className="orders-panel" aria-label="Управление заявками">
      <header className="panel-header orders-panel__header">
        <h2>Таблица управления заявками</h2>
        <div className="orders-panel__actions">
          <div className="status-filters" role="tablist" aria-label="Фильтр по статусу">
            {STATUS_FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={status === item}
                className={status === item ? 'is-active' : undefined}
                onClick={() => onFilterStatusChange(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="extra-filters">
            <label className="check-filter">
              <input
                type="checkbox"
                checked={onlyWithDebt}
                onChange={(e) => onOnlyWithDebtChange(e.target.checked)}
              />
              <span>Только с долгом</span>
            </label>
            <label className="check-filter">
              <input
                type="checkbox"
                checked={hotOrOverdue}
                onChange={(e) => onHotOrOverdueChange(e.target.checked)}
              />
              <span>Горящие / просроченные</span>
            </label>
          </div>

          <button
            type="button"
            className="btn-csv"
            onClick={() => downloadOrdersCsv(filteredAll)}
            disabled={filteredAll.length === 0}
          >
            Экспорт в CSV
          </button>
        </div>
      </header>

      <p className="orders-summary" aria-live="polite">
        Показано заказов: {summary.count}
        {' · '}
        Сумма: {formatTenge(summary.amount)}
        {' · '}
        Предоплата: {formatTenge(summary.prepayment)}
        {' · '}
        Остаток долга: {formatTenge(summary.remainingDebt)}
      </p>

      <div className="table-scroll">
        <table className="orders-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Клиент</th>
              <th>Услуга / Товар</th>
              <th>Сумма</th>
              <th>Дата</th>
              <th>Предоплата</th>
              <th>Остаток долга</th>
              <th>Дедлайн</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="orders-table__empty">
                  Нет заказов по выбранному фильтру
                </td>
              </tr>
            ) : (
              rows.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  onStatusChange={onOrderStatusChange}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function OrderRow({
  order,
  onStatusChange,
}: {
  order: Order
  onStatusChange: (orderId: string, status: OrderStatus) => void
}) {
  const debt = remainingDebt(order)
  const urgency = deadlineUrgency(order)
  const paidShare = formatPaymentShare(order.prepayment, order.amount)
  const statusClass = STATUS_CLASS[order.status]

  return (
    <tr>
      <td>{order.id}</td>
      <td>
        <div className="client-cell">
          <span className="client-cell__name">{order.clientName}</span>
          <a className="client-cell__phone" href={telHref(order.phone)}>
            {order.phone}
          </a>
        </div>
      </td>
      <td>{order.service}</td>
      <td className="num">{formatTenge(order.amount)}</td>
      <td className="num">{formatDateOnly(order.createdAt)}</td>
      <td className="num">
        {formatTenge(order.prepayment)}{' '}
        <span className="muted-share">({paidShare})</span>
      </td>
      <td>
        {debt > 0 ? (
          <span className="debt-value num">{formatTenge(debt)}</span>
        ) : (
          <span className="paid-badge">Оплачено</span>
        )}
      </td>
      <td>
        <div className="deadline-cell">
          <span
            className={
              order.status === 'Оплачен' || order.status === 'Отменен'
                ? 'deadline-cell__date is-done'
                : 'deadline-cell__date'
            }
          >
            {formatDateOnly(order.deadline)}
          </span>
          {urgency === 'overdue' ? (
            <span className="urgency-badge urgency-badge--overdue">Просрочен</span>
          ) : null}
          {urgency === 'hot' ? (
            <span className="urgency-badge urgency-badge--hot">Скоро сдача</span>
          ) : null}
        </div>
      </td>
      <td>
        <label className="status-select-wrap">
          <span className="visually-hidden">Статус заявки {order.id}</span>
          <select
            className={`status-select ${statusClass}`}
            value={order.status}
            onChange={(e) => onStatusChange(order.id, e.target.value as OrderStatus)}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </td>
    </tr>
  )
}
