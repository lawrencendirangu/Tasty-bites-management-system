import { useMemo, useState } from 'react'
import { ordersSeed } from '../data/mockData'
import type { Order, OrderStatus } from '../types'

const statusFlow: OrderStatus[] = [
  'pending',
  'preparing',
  'ready',
  'served',
  'completed',
  'cancelled',
]

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function nextStatus(status: OrderStatus): OrderStatus {
  const index = statusFlow.indexOf(status)
  if (index === -1 || index === statusFlow.length - 1) return status
  return statusFlow[index + 1]
}

export function OrdersPage() {
  const [orders, setOrders] = useState(ordersSeed)
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')
  const [form, setForm] = useState({
    tableNumber: '',
    customerName: '',
    itemName: '',
    quantity: 1,
    amount: 0,
    notes: '',
    status: 'pending' as OrderStatus,
  })

  const visibleOrders = useMemo(
    () => (filter === 'all' ? orders : orders.filter((order) => order.status === filter)),
    [orders, filter],
  )

  function advanceOrderStatus(orderId: string) {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus(order.status) } : order,
      ),
    )
  }

  function setOrderStatus(orderId: string, status: OrderStatus) {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ),
    )
  }

  function handleAddOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const newOrder: Order = {
      id: `TB-${Math.floor(Math.random() * 9000) + 1000}`,
      tableNumber: form.tableNumber || 'N/A',
      customerName: form.customerName || 'Walk-in',
      items: [
        {
          menuItemId: `m-${crypto.randomUUID().slice(0, 8)}`,
          itemName: form.itemName || 'Custom item',
          quantity: Math.max(1, form.quantity),
        },
      ],
      notes: form.notes || undefined,
      status: form.status,
      amount: Math.max(0, form.amount),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setOrders((current) => [newOrder, ...current])
    setForm({
      tableNumber: '',
      customerName: '',
      itemName: '',
      quantity: 1,
      amount: 0,
      notes: '',
      status: 'pending',
    })
  }

  return (
    <div className="space-y-4">
      <section className="glass rounded-2xl border border-sky-500/15 p-4">
        <h2 className="font-display text-lg font-semibold text-slate-100">Add Order</h2>
        <form onSubmit={handleAddOrder} className="mt-3 grid gap-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <input
              value={form.tableNumber}
              onChange={(event) => setForm((prev) => ({ ...prev, tableNumber: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Table number"
            />
            <input
              value={form.customerName}
              onChange={(event) => setForm((prev) => ({ ...prev, customerName: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Customer name"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={form.itemName}
              onChange={(event) => setForm((prev) => ({ ...prev, itemName: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Item name"
            />
            <input
              type="number"
              min={1}
              value={form.quantity}
              onChange={(event) => setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Quantity"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={form.amount}
              onChange={(event) => setForm((prev) => ({ ...prev, amount: Number(event.target.value) }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Total amount (USD)"
            />
            <select
              value={form.status}
              onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value as OrderStatus }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            >
              {statusFlow.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={form.notes}
            onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            rows={2}
            placeholder="Notes"
          />
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 py-2 font-medium text-white"
          >
            Add Order
          </button>
        </form>
      </section>

      <section className="glass rounded-2xl border border-sky-500/15 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-slate-100">Order Management</h2>
          <div className="flex flex-wrap gap-2">
            {(['all', ...statusFlow] as const).map((statusOption) => (
              <button
                key={statusOption}
                type="button"
                onClick={() => setFilter(statusOption)}
                className={`rounded-lg px-3 py-1.5 text-xs capitalize transition ${
                  filter === statusOption
                    ? 'bg-sky-500/30 text-sky-100'
                    : 'border border-slate-700 text-slate-300 hover:border-sky-500/30'
                }`}
              >
                {statusOption}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="glass overflow-hidden rounded-2xl border border-sky-500/15">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-900/70 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Table</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order.id} className="border-t border-white/5 text-slate-200">
                  <td className="px-4 py-3 font-medium">#{order.id}</td>
                  <td className="px-4 py-3">{order.tableNumber}</td>
                  <td className="px-4 py-3">{order.customerName ?? 'Walk-in'}</td>
                  <td className="px-4 py-3">
                    {order.items.map((item) => `${item.quantity}x ${item.itemName}`).join(', ')}
                  </td>
                  <td className="px-4 py-3">{currency.format(order.amount)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(event) => setOrderStatus(order.id, event.target.value as OrderStatus)}
                      className="rounded-lg border border-slate-700 bg-slate-900/60 px-2 py-1 text-xs capitalize text-slate-200"
                    >
                      {statusFlow.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(order.id)}
                      className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-xs text-sky-200 hover:bg-sky-500/20"
                    >
                      Advance Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
