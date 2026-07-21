import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Trash2 } from 'lucide-react'
import { menuItems as demoMenuItems } from '../data/mockData'
import { createMenuItem, deleteMenuItem, listMenuItems, updateMenuItem, type MenuItemInput } from '../lib/menu'
import type { MenuItem } from '../types'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const withBase = (path: string) => `${import.meta.env.BASE_URL}${path}`

const imageOptions = [
  { label: 'American Burger', value: withBase('american%20burger.jpg') },
  { label: 'Chicken Burger', value: withBase('chicken%20burger.jpg') },
  { label: 'Beef Wrap', value: withBase('beef%20Wrap.jpg') },
  { label: 'Grand Combo', value: withBase('grand%20combo.jpg') },
  { label: 'Grill Mix Platter', value: withBase('grill%20mix%20platter.jpg') },
  { label: 'Pizza', value: withBase('pizza.jpg') },
  { label: 'Power Bowl', value: withBase('power%20bowl.jpg') },
  { label: 'BBQ Chicken Wings & Cheeseburger Platter', value: withBase('Air%20Fryer%20Recipes%20_%20BBQ%20Chicken%20Wings%20%26%20Cheeseburger%20Platter.jpg') },
]

export function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>(demoMenuItems)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({
    name: '',
    category: '',
    price: 0,
    description: '',
    image: imageOptions[0].value,
    popularCount: 0,
  })

  async function loadItems() {
    setBusy(true)
    setMessage('')
    const result = await listMenuItems()
    if (result.ok && result.data) {
      setItems(result.data)
      setMessage('Loaded menu items from Supabase.')
    } else {
      setItems(demoMenuItems)
      setMessage(result.message ?? 'Using demo menu data.')
    }
    setBusy(false)
  }

  useEffect(() => {
    void loadItems()
  }, [])

  const soldOutCount = useMemo(() => items.filter((item) => item.soldOut).length, [items])

  async function handleAddItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')

    const input: MenuItemInput = {
      name: form.name,
      category: form.category,
      price: form.price,
      imageUrl: form.image,
      description: form.description,
      popularCount: form.popularCount,
      available: true,
      soldOut: false,
    }

    const result = await createMenuItem(input)
    if (result.ok && result.data) {
      setItems((current) => [result.data, ...current])
      setMessage('Menu item saved to Supabase.')
    } else {
      const localItem: MenuItem = {
        id: crypto.randomUUID(),
        name: form.name,
        category: form.category,
        price: form.price,
        available: true,
        soldOut: false,
        image: form.image,
        description: form.description,
        popularCount: form.popularCount,
      }
      setItems((current) => [localItem, ...current])
      setMessage(result.message ?? 'Saved locally for demo mode.')
    }

    setForm({
      name: '',
      category: '',
      price: 0,
      description: '',
      image: imageOptions[0].value,
      popularCount: 0,
    })
    setBusy(false)
  }

  async function toggleSoldOut(item: MenuItem) {
    setBusy(true)
    setMessage('')
    const nextSoldOut = !item.soldOut
    const result = await updateMenuItem(item.id, {
      soldOut: nextSoldOut,
      available: !nextSoldOut,
    })

    if (result.ok && result.data) {
      setItems((current) => current.map((currentItem) => (currentItem.id === item.id ? result.data : currentItem)))
      setMessage(`${item.name} updated in Supabase.`)
    } else {
      setItems((current) =>
        current.map((currentItem) =>
          currentItem.id === item.id
            ? {
                ...currentItem,
                soldOut: nextSoldOut,
                available: !nextSoldOut,
              }
            : currentItem,
        ),
      )
      setMessage(result.message ?? 'Updated locally in demo mode.')
    }
    setBusy(false)
  }

  async function handleDeleteItem(itemId: string) {
    setBusy(true)
    setMessage('')
    const result = await deleteMenuItem(itemId)
    if (result.ok) {
      setItems((current) => current.filter((item) => item.id !== itemId))
      setMessage('Menu item removed.')
    } else {
      setItems((current) => current.filter((item) => item.id !== itemId))
      setMessage(result.message ?? 'Removed locally in demo mode.')
    }
    setBusy(false)
  }

  return (
    <div className="space-y-4">
      <section className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/15 p-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-100">Menu Management</h2>
          <p className="text-sm text-slate-400">Manage categories, pricing, availability, and sold-out state.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadItems()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
        <form onSubmit={handleAddItem} className="glass rounded-2xl border border-sky-500/15 p-4">
          <h3 className="font-display text-lg font-semibold text-slate-100">Add Menu Item</h3>
          <p className="mt-1 text-sm text-slate-400">This saves to the `menu_items` table when Supabase is connected.</p>

          <div className="mt-4 grid gap-3 text-sm">
            <p className="text-xs text-slate-400">Item name</p>
            <input
              required
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Item name"
            />
            <p className="text-xs text-slate-400">Category</p>
            <input
              required
              value={form.category}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Category"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(event) => setForm((prev) => ({ ...prev, price: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Price"
              />
              <input
                type="number"
                min={0}
                value={form.popularCount}
                onChange={(event) => setForm((prev) => ({ ...prev, popularCount: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Popular count"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <p>Price (USD)</p>
              <p>Popularity count</p>
            </div>
            <p className="text-xs text-slate-400">Menu image</p>
            <select
              value={form.image}
              onChange={(event) => setForm((prev) => ({ ...prev, image: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            >
              {imageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-400">Description</p>
            <textarea
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              className="min-h-28 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              rows={4}
              placeholder="Description"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 py-2 font-medium text-white disabled:opacity-60"
            >
              <Plus size={14} />
              Save Menu Item
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/5 bg-white/5 p-3 text-sm text-slate-200">
              Total items: {items.length}
            </div>
            <div className="rounded-2xl border border-amber-500/15 bg-amber-500/10 p-3 text-sm text-amber-100">
              Sold out: {soldOutCount}
            </div>
            <div className="rounded-2xl border border-sky-500/15 bg-sky-500/10 p-3 text-sm text-sky-100">
              Supabase: {busy ? 'Syncing...' : 'Ready'}
            </div>
          </div>

          {message ? (
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
              {message}
            </div>
          ) : null}

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
            {items.map((item) => (
              <article key={item.id} className="glass rounded-2xl border border-sky-500/15 p-3">
                <img src={item.image} alt={item.name} className="h-40 w-full rounded-xl object-cover" />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="font-medium text-slate-100">{item.name}</p>
                  <span className="text-sm text-sky-300">{currency.format(item.price)}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{item.category}</p>
                <p className="mt-2 text-sm text-slate-300">{item.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      item.soldOut ? 'bg-red-500/20 text-red-200' : 'bg-emerald-500/20 text-emerald-200'
                    }`}
                  >
                    {item.soldOut ? 'Sold Out' : 'Available'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleSoldOut(item)}
                    className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:border-sky-500/30"
                  >
                    {item.soldOut ? 'Mark Available' : 'Mark Sold Out'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteItem(item.id)}
                    className="rounded-lg border border-red-500/25 bg-red-500/10 px-2 py-1 text-xs text-red-200"
                  >
                    <Trash2 size={12} className="inline-block align-[-2px]" /> Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        </div>
      </section>
    </div>
  )
}
