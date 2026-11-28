import { useMemo, useState } from 'react'
import { KpiGrid } from './components/KpiGrid'
import { OrdersTable } from './components/OrdersTable'
import { PeriodToggle } from './components/PeriodToggle'
import { RevenueChart } from './components/RevenueChart'
import { MOCK_ORDERS } from './data/mockOrders'
import type { Order, OrderStatus, Period, StatusFilter } from './types'
import {
  applyStatusChange,
  buildKpis,
  buildRevenueSeries,
  filterOrders,
  latestOrders,
  summarizeOrders,
} from './utils/metrics'
import './App.css'

export default function App() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS)
  const [period, setPeriod] = useState<Period>('week')
  const [status, setStatus] = useState<StatusFilter>('Все')
  const [onlyWithDebt, setOnlyWithDebt] = useState(false)
  const [hotOrOverdue, setHotOrOverdue] = useState(false)

  const kpis = useMemo(() => buildKpis(orders, period), [orders, period])
  const series = useMemo(() => buildRevenueSeries(orders, period), [orders, period])

  const filteredAll = useMemo(
    () =>
      filterOrders(orders, {
        status,
        onlyWithDebt,
        hotOrOverdue,
      }),
    [orders, status, onlyWithDebt, hotOrOverdue],
  )

  const tableRows = useMemo(() => latestOrders(filteredAll, 12), [filteredAll])
  const summary = useMemo(() => summarizeOrders(filteredAll), [filteredAll])

  function handleOrderStatusChange(orderId: string, nextStatus: OrderStatus) {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? applyStatusChange(order, nextStatus) : order,
      ),
    )
  }

  return (
    <div className="app">
      <div className="app__bg" aria-hidden="true" />
      <div className="app__shell">
        <header className="app-header">
          <div>
            <p className="brand">MebelExpress</p>
            <h1>SaaS-панель управления</h1>
            <p className="app-header__sub">
              Идея №6 · аналитика заказов, предоплаты и дедлайны цеха
            </p>
          </div>
          <PeriodToggle value={period} onChange={setPeriod} />
        </header>

        <KpiGrid cards={kpis} />
        <RevenueChart data={series} />
        <OrdersTable
          rows={tableRows}
          filteredAll={filteredAll}
          summary={summary}
          status={status}
          onlyWithDebt={onlyWithDebt}
          hotOrOverdue={hotOrOverdue}
          onFilterStatusChange={setStatus}
          onOnlyWithDebtChange={setOnlyWithDebt}
          onHotOrOverdueChange={setHotOrOverdue}
          onOrderStatusChange={handleOrderStatusChange}
        />
      </div>
    </div>
  )
}
