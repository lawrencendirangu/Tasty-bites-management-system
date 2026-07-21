import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  createReportSnapshot,
  deleteReportSnapshot,
  listReportSnapshots,
  type ReportPeriod,
  type ReportSnapshot,
} from '../lib/reports'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const demoSnapshots: ReportSnapshot[] = [
  {
    id: 'report-1',
    report_period: 'daily',
    period_start: '2026-07-20',
    period_end: '2026-07-20',
    total_sales: 5200,
    orders_count: 86,
    reservations_count: 18,
    best_selling_item: 'Chicken Burger',
    peak_hour: '20:00-21:00',
    notes: 'Dinner traffic was strong.',
    created_by_email: 'admin@tastybites.com',
    created_at: new Date().toISOString(),
  },
  {
    id: 'report-2',
    report_period: 'weekly',
    period_start: '2026-07-14',
    period_end: '2026-07-20',
    total_sales: 34100,
    orders_count: 534,
    reservations_count: 102,
    best_selling_item: 'American Burger',
    peak_hour: '19:30-20:30',
    notes: 'Family combos lifted average ticket size.',
    created_by_email: 'manager@tastybites.com',
    created_at: new Date().toISOString(),
  },
]

export function ReportsPage() {
  const { user } = useAuth()
  const [snapshots, setSnapshots] = useState<ReportSnapshot[]>(demoSnapshots)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    reportPeriod: 'daily' as ReportPeriod,
    periodStart: '2026-07-21',
    periodEnd: '2026-07-21',
    totalSales: 0,
    ordersCount: 0,
    reservationsCount: 0,
    bestSellingItem: '',
    peakHour: '',
    notes: '',
  })

  async function loadSnapshots() {
    setBusy(true)
    setMessage('')
    const result = await listReportSnapshots()
    if (result.ok && result.data) {
      setSnapshots(result.data)
      setMessage('Loaded report snapshots from Supabase.')
    } else {
      setSnapshots(demoSnapshots)
      setMessage(result.message ?? 'Using demo report snapshots.')
    }
    setBusy(false)
  }

  useEffect(() => {
    void loadSnapshots()
  }, [])

  const totalSales = useMemo(
    () => snapshots.reduce((sum, snapshot) => sum + Number(snapshot.total_sales), 0),
    [snapshots],
  )

  async function handleCreateSnapshot(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')

    const createdByEmail = user?.email ?? 'admin@tastybites.com'
    const result = await createReportSnapshot({
      reportPeriod: form.reportPeriod,
      periodStart: form.periodStart,
      periodEnd: form.periodEnd,
      totalSales: form.totalSales,
      ordersCount: form.ordersCount,
      reservationsCount: form.reservationsCount,
      bestSellingItem: form.bestSellingItem || undefined,
      peakHour: form.peakHour || undefined,
      notes: form.notes || undefined,
      createdByEmail,
    })

    if (result.ok && result.data) {
      setSnapshots((current) => [result.data, ...current])
      setMessage(`Snapshot saved to Supabase by ${createdByEmail}.`)
    } else {
      const fallbackSnapshot: ReportSnapshot = {
        id: crypto.randomUUID(),
        report_period: form.reportPeriod,
        period_start: form.periodStart,
        period_end: form.periodEnd,
        total_sales: form.totalSales,
        orders_count: form.ordersCount,
        reservations_count: form.reservationsCount,
        best_selling_item: form.bestSellingItem || null,
        peak_hour: form.peakHour || null,
        notes: form.notes || null,
        created_by_email: createdByEmail,
        created_at: new Date().toISOString(),
      }
      setSnapshots((current) => [fallbackSnapshot, ...current])
      setMessage(result.message ?? 'Saved locally for demo mode.')
    }

    setForm((current) => ({
      ...current,
      totalSales: 0,
      ordersCount: 0,
      reservationsCount: 0,
      bestSellingItem: '',
      peakHour: '',
      notes: '',
    }))
    setBusy(false)
  }

  async function handleDeleteSnapshot(snapshotId: string) {
    setBusy(true)
    setMessage('')
    const result = await deleteReportSnapshot(snapshotId)
    setSnapshots((current) => current.filter((snapshot) => snapshot.id !== snapshotId))
    setMessage(result.ok ? 'Snapshot removed.' : (result.message ?? 'Removed locally in demo mode.'))
    setBusy(false)
  }

  return (
    <div className="space-y-4">
      <section className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/15 p-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-100">Reports</h2>
          <p className="text-sm text-slate-400">Store daily, weekly, and monthly snapshots for quick performance review.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadSnapshots()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
        <form onSubmit={handleCreateSnapshot} className="glass rounded-2xl border border-sky-500/15 p-4">
          <h3 className="font-display text-lg font-semibold text-slate-100">Create Snapshot</h3>
          <div className="mt-4 grid gap-3 text-sm">
            <p className="text-xs uppercase tracking-wide text-slate-400">Period and date range</p>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={form.reportPeriod}
                onChange={(event) => setForm((prev) => ({ ...prev, reportPeriod: event.target.value as ReportPeriod }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <input
                type="date"
                value={form.periodStart}
                onChange={(event) => setForm((prev) => ({ ...prev, periodStart: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              />
              <input
                type="date"
                value={form.periodEnd}
                onChange={(event) => setForm((prev) => ({ ...prev, periodEnd: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
              <p>Report period</p>
              <p>Start date</p>
              <p>End date</p>
            </div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Performance metrics</p>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={0}
                value={form.totalSales}
                onChange={(event) => setForm((prev) => ({ ...prev, totalSales: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Total sales (USD)"
              />
              <input
                type="number"
                min={0}
                value={form.ordersCount}
                onChange={(event) => setForm((prev) => ({ ...prev, ordersCount: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Orders"
              />
              <input
                type="number"
                min={0}
                value={form.reservationsCount}
                onChange={(event) => setForm((prev) => ({ ...prev, reservationsCount: Number(event.target.value) }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Reservations"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
              <p>Total sales (USD)</p>
              <p>Orders count</p>
              <p>Reservations count</p>
            </div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Insights</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={form.bestSellingItem}
                onChange={(event) => setForm((prev) => ({ ...prev, bestSellingItem: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Best selling item"
              />
              <input
                value={form.peakHour}
                onChange={(event) => setForm((prev) => ({ ...prev, peakHour: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Peak hour"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <p>Best selling item</p>
              <p>Peak hour</p>
            </div>
            <textarea
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="min-h-24 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              rows={3}
              placeholder="Notes"
            />
            <p className="text-xs text-slate-400">Notes</p>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 py-2 font-medium text-white disabled:opacity-60"
            >
              <Plus size={14} />
              Save Snapshot
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/5 bg-white/5 p-3 text-sm text-slate-200">
              Snapshots: {snapshots.length}
            </div>
            <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/10 p-3 text-sm text-emerald-100">
              Total sales: {currency.format(totalSales)}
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

          <section className="space-y-3">
            {snapshots.map((snapshot) => (
              <article key={snapshot.id} className="glass rounded-2xl border border-white/5 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-100">
                      {snapshot.report_period.toUpperCase()} • {snapshot.period_start} to {snapshot.period_end}
                    </p>
                    <p className="text-xs text-slate-400">Created by {snapshot.created_by_email ?? 'Unknown'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSnapshot(snapshot.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-2 py-1 text-xs text-red-200"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
                <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
                  <p>Sales: {currency.format(snapshot.total_sales)}</p>
                  <p>Orders: {snapshot.orders_count}</p>
                  <p>Reservations: {snapshot.reservations_count}</p>
                  <p>Best item: {snapshot.best_selling_item ?? 'N/A'}</p>
                  <p>Peak hour: {snapshot.peak_hour ?? 'N/A'}</p>
                </div>
                <p className="mt-2 text-xs text-slate-400">{snapshot.notes ?? 'No notes provided.'}</p>
              </article>
            ))}
          </section>
        </div>
      </section>
    </div>
  )
}
