import { useMemo, useState } from 'react'
import { ordersSeed } from '../data/mockData'
import type { OrderStatus } from '../types'

const kitchenStatuses: OrderStatus[] = ['pending', 'preparing', 'ready', 'completed']

function advanceKitchenStatus(status: OrderStatus): OrderStatus {
  if (status === 'pending') return 'preparing'
  if (status === 'preparing') return 'ready'
  if (status === 'ready') return 'completed'
  return status
}

function actionLabel(status: OrderStatus): string {
  if (status === 'pending') return 'Start Preparing'
  if (status === 'preparing') return 'Mark Ready'
  if (status === 'ready') return 'Complete'
  return 'Completed'
}

export function KitchenDisplayPage() {
  const [orders, setOrders] = useState(ordersSeed)

  const kitchenOrders = useMemo(
    () => orders.filter((order) => kitchenStatuses.includes(order.status)),
    [orders],
  )

  function updateStatus(orderId: string) {
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId
          ? { ...order, status: advanceKitchenStatus(order.status) }
          : order,
      ),
    )
  }

  return (
    <div className="space-y-4">
      <section className="glass rounded-2xl border border-sky-500/15 p-4">
        <h2 className="font-display text-xl font-semibold text-slate-100">Kitchen Display System</h2>
        <p className="mt-1 text-sm text-slate-400">
          Real-time prep board for kitchen staff with clear status progression and large, readable cards.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {kitchenOrders.map((order) => (
          <article key={order.id} className="glass rounded-2xl border border-sky-500/15 p-4">
            <div className="flex items-center justify-between">
              <p className="font-display text-lg font-semibold text-slate-100">#{order.id}</p>
              <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-xs capitalize text-sky-200">
                {order.status}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-300">Table {order.tableNumber}</p>
            <p className="text-xs text-slate-500">Timer: {order.createdAt}</p>

            <ul className="mt-3 space-y-1 text-sm text-slate-200">
              {order.items.map((item) => (
                <li key={`${order.id}-${item.menuItemId}`}>• {item.quantity}x {item.itemName}</li>
              ))}
            </ul>

            {order.notes ? (
              <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/10 px-2 py-1 text-xs text-amber-200">
                Note: {order.notes}
              </p>
            ) : null}

            <button
              type="button"
              disabled={order.status === 'completed' || order.status === 'cancelled'}
              onClick={() => updateStatus(order.id)}
              className="mt-4 w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              {actionLabel(order.status)}
            </button>
          </article>
        ))}
      </section>
    </div>
  )
}
