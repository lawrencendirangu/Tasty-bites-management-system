import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  createInventoryItem,
  deleteInventoryItem,
  listInventoryItems,
  type InventoryItem,
} from '../lib/inventory'

const demoInventory: InventoryItem[] = [
  {
    id: 'inv-1',
    item_name: 'Burger Buns',
    sku: 'ING-BUN-001',
    category: 'Bakery',
    quantity: 180,
    unit: 'pcs',
    supplier: 'City Bakery',
    cost_per_unit: 18,
    low_stock_threshold: 40,
    status: 'active',
    last_restocked_at: new Date().toISOString(),
    notes: 'Used for burger menu items',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'inv-2',
    item_name: 'Chicken Fillets',
    sku: 'MEAT-CHK-004',
    category: 'Protein',
    quantity: 54,
    unit: 'kg',
    supplier: 'Fresh Farms',
    cost_per_unit: 640,
    low_stock_threshold: 20,
    status: 'low_stock',
    last_restocked_at: new Date().toISOString(),
    notes: 'Used for chicken burger and grill items',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'inv-3',
    item_name: 'Pizza Cheese',
    sku: 'DAI-CHS-008',
    category: 'Dairy',
    quantity: 0,
    unit: 'kg',
    supplier: 'Milky Way',
    cost_per_unit: 780,
    low_stock_threshold: 15,
    status: 'out_of_stock',
    last_restocked_at: null,
    notes: 'Reorder urgently',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const statusLabel: Record<InventoryItem['status'], string> = {
  active: 'Active',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock',
  inactive: 'Inactive',
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function InventoryPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<InventoryItem[]>(demoInventory)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    itemName: '',
    sku: '',
    category: '',
    quantity: 0,
    unit: 'pcs',
    supplier: '',
    costPerUnit: 0,
    lowStockThreshold: 10,
  })

  async function loadItems() {
    setBusy(true)
    setMessage('')
    const result = await listInventoryItems()
    if (result.ok && result.data) {
      setItems(result.data)
      setMessage('Loaded inventory from Supabase.')
    } else {
      setItems(demoInventory)
      setMessage(result.message ?? 'Using demo inventory data.')
    }
    setBusy(false)
  }

  useEffect(() => {
    void loadItems()
  }, [])

  const lowStockCount = useMemo(
    () => items.filter((item) => item.status === 'low_stock' || item.status === 'out_of_stock').length,
    [items],
  )

  async function handleAddItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')

    const createdByEmail = user?.email ?? 'admin@tastybites.com'
    const result = await createInventoryItem({
      itemName: form.itemName,
      sku: form.sku || undefined,
      category: form.category || undefined,
      quantity: form.quantity,
      unit: form.unit,
      supplier: form.supplier || undefined,
      costPerUnit: form.costPerUnit,
      lowStockThreshold: form.lowStockThreshold,
      status: form.quantity <= form.lowStockThreshold ? 'low_stock' : 'active',
      notes: `Created by ${createdByEmail}`,
    })

    if (result.ok && result.data) {
      setItems((current) => [result.data, ...current])
      setMessage(`Saved to Supabase by ${createdByEmail}.`)
    } else {
      const fallbackItem: InventoryItem = {
        id: crypto.randomUUID(),
        item_name: form.itemName,
        sku: form.sku || null,
        category: form.category || null,
        quantity: form.quantity,
        unit: form.unit,
        supplier: form.supplier || null,
        cost_per_unit: form.costPerUnit,
        low_stock_threshold: form.lowStockThreshold,
        status: form.quantity <= form.lowStockThreshold ? 'low_stock' : 'active',
        last_restocked_at: null,
        notes: `Created locally by ${createdByEmail}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setItems((current) => [fallbackItem, ...current])
      setMessage(result.message ?? 'Saved locally for demo mode.')
    }

    setForm({
      itemName: '',
      sku: '',
      category: '',
      quantity: 0,
      unit: 'pcs',
      supplier: '',
      costPerUnit: 0,
      lowStockThreshold: 10,
    })
    setBusy(false)
  }

  async function handleDeleteItem(itemId: string) {
    setBusy(true)
    setMessage('')
    const result = await deleteInventoryItem(itemId)
    if (result.ok) {
      setItems((current) => current.filter((item) => item.id !== itemId))
      setMessage('Inventory item removed.')
    } else {
      setItems((current) => current.filter((item) => item.id !== itemId))
      setMessage(result.message ?? 'Removed locally in demo mode.')
    }
    setBusy(false)
  }

  return (
    <div className="space-y-4">
      <section className="glass rounded-2xl border border-white/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-100">Inventory Management</h2>
            <p className="text-sm text-slate-400">
              Track ingredients, stock levels, suppliers, and alerts from Supabase.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadItems()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-sm text-slate-200">
            Total items: {items.length}
          </div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-100">
            Low stock alerts: {lowStockCount}
          </div>
          <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-3 text-sm text-sky-100">
            Supabase: {busy ? 'Syncing...' : 'Ready'}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr_1.4fr]">
        <form onSubmit={handleAddItem} className="glass rounded-2xl border border-white/5 p-4">
          <h3 className="font-display text-lg font-semibold text-slate-100">Add Inventory Item</h3>
          <div className="mt-4 grid gap-3 text-sm">
            <p className="text-xs text-slate-400">Item name</p>
            <input
              value={form.itemName}
              onChange={(event) => setForm((prev) => ({ ...prev, itemName: event.target.value }))}
              required
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Item name"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={form.sku}
                onChange={(event) => setForm((prev) => ({ ...prev, sku: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="SKU"
              />
              <input
                value={form.category}
                onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Category"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <p>SKU</p>
              <p>Category</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={form.quantity}
                onChange={(event) => setForm((prev) => ({ ...prev, quantity: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Quantity"
              />
              <input
                value={form.unit}
                onChange={(event) => setForm((prev) => ({ ...prev, unit: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Unit"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <p>Quantity</p>
              <p>Unit</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={form.costPerUnit}
                onChange={(event) => setForm((prev) => ({ ...prev, costPerUnit: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Cost per unit"
              />
              <input
                type="number"
                min={0}
                value={form.lowStockThreshold}
                onChange={(event) => setForm((prev) => ({ ...prev, lowStockThreshold: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Inventory threshold"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <p>Cost per unit (USD)</p>
              <p>Inventory threshold</p>
            </div>
            <p className="text-xs text-slate-400">Supplier</p>
            <input
              value={form.supplier}
              onChange={(event) => setForm((prev) => ({ ...prev, supplier: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Supplier"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-700 px-4 py-2.5 font-medium text-white disabled:opacity-60"
            >
              <Plus size={14} />
              Add Item
            </button>
          </div>
        </form>

        <div className="glass rounded-2xl border border-white/5 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-slate-100">Current Stock</h3>
            <p className="text-xs text-slate-400">Values stored in USD where applicable</p>
          </div>

          {message ? (
            <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
              {message}
            </p>
          ) : null}

          <div className="mt-4 space-y-3">
            {items.map((item) => (
              <article key={item.id} className="rounded-2xl border border-white/5 bg-white/5 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-100">{item.item_name}</p>
                    <p className="text-xs text-slate-400">
                      {item.category ?? 'Uncategorized'} • {item.supplier ?? 'No supplier'}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200">
                    {statusLabel[item.status]}
                  </span>
                </div>
                <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
                  <p>Quantity: {item.quantity} {item.unit}</p>
                  <p>Cost: {currency.format(item.cost_per_unit)}</p>
                  <p>Inventory threshold: {item.low_stock_threshold}</p>
                  <p>SKU: {item.sku ?? 'N/A'}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">Updated: {new Date(item.updated_at).toLocaleString()}</p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDeleteItem(item.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-2 py-1 text-xs text-red-200 disabled:opacity-60"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
