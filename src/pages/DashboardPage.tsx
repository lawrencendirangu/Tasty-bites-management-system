import { useEffect, useState } from 'react'
import {
  Activity,
  CalendarCheck,
  Clock3,
  DollarSign,
  ShoppingBag,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useNavigate } from 'react-router-dom'
import { menuItems, ordersSeed, reservationsSeed, revenueSeries, tablesSeed } from '../data/mockData'
import { StatCard } from '../components/ui/StatCard'
import { listReportSnapshots, type ReportSnapshot } from '../lib/reports'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const monthLabel = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
})

function parseSqlDate(value: string) {
  return new Date(`${value}T00:00:00`)
}

function isCurrentMonth(value: string) {
  const date = parseSqlDate(value)
  const now = new Date()
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
}

function getMonthlyRevenueSummary(snapshots: ReportSnapshot[]) {
  const currentMonthName = monthLabel.format(new Date())

  const monthlySnapshot = snapshots
    .filter((snapshot) => snapshot.report_period === 'monthly' && isCurrentMonth(snapshot.period_start))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]

  if (monthlySnapshot) {
    return {
      value: Number(monthlySnapshot.total_sales),
      hint: `From monthly snapshot (${currentMonthName})`,
    }
  }

  const dailyTotal = snapshots
    .filter((snapshot) => snapshot.report_period === 'daily' && isCurrentMonth(snapshot.period_start))
    .reduce((sum, snapshot) => sum + Number(snapshot.total_sales), 0)

  if (dailyTotal > 0) {
    return {
      value: dailyTotal,
      hint: `Sum of daily snapshots (${currentMonthName})`,
    }
  }

  const weeklyTotal = snapshots
    .filter((snapshot) => snapshot.report_period === 'weekly' && isCurrentMonth(snapshot.period_end))
    .reduce((sum, snapshot) => sum + Number(snapshot.total_sales), 0)

  if (weeklyTotal > 0) {
    return {
      value: weeklyTotal,
      hint: `Sum of weekly snapshots (${currentMonthName})`,
    }
  }

  return null
}

export function DashboardPage() {
  const navigate = useNavigate()
  const fallbackMonthlyRevenue = Math.round(revenueSeries.reduce((sum, day) => sum + day.revenue, 0) * 4.3)
  const [monthlyRevenue, setMonthlyRevenue] = useState(fallbackMonthlyRevenue)
  const [monthlyRevenueHint, setMonthlyRevenueHint] = useState(`Estimated for ${monthLabel.format(new Date())}`)
  const activeTables = tablesSeed.filter((table) => table.status === 'occupied').length
  const pendingKitchen = ordersSeed.filter((order) => order.status === 'pending').length

  useEffect(() => {
    async function loadMonthlyRevenue() {
      const result = await listReportSnapshots()
      if (!result.ok || !result.data) return

      const summary = getMonthlyRevenueSummary(result.data)
      if (!summary) return

      setMonthlyRevenue(summary.value)
      setMonthlyRevenueHint(summary.hint)
    }

    void loadMonthlyRevenue()
  }, [])

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard
          title="Monthly Revenue"
          value={currency.format(monthlyRevenue)}
          hint={monthlyRevenueHint}
          icon={<DollarSign size={18} />}
          to="/app/reports"
        />
        <StatCard
          title="Orders Today"
          value={`${ordersSeed.length}`}
          delta="+8.3% vs yesterday"
          icon={<ShoppingBag size={18} />}
          to="/app/orders"
        />
        <StatCard
          title="Active Tables"
          value={`${activeTables} / ${tablesSeed.length}`}
          hint="53% occupied"
          icon={<Activity size={18} />}
          to="/app/tables"
        />
        <StatCard
          title="Pending Kitchen Orders"
          value={`${pendingKitchen}`}
          hint="View in kitchen"
          icon={<Clock3 size={18} />}
          to="/app/kitchen"
        />
        <StatCard
          title="Reservations Today"
          value={`${reservationsSeed.length}`}
          delta="+6.2% vs yesterday"
          icon={<CalendarCheck size={18} />}
          to="/app/reservations"
        />
        <StatCard
          title="Staff On Duty"
          value="12"
          hint="View all staff"
          icon={<Users size={18} />}
          to="/app/staff"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[2fr_1fr_1.2fr]">
        <article className="glass rounded-2xl border border-white/5 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Revenue Overview</h2>
            <span className="rounded-lg border border-white/10 px-2 py-1 text-xs text-slate-300">This Week</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.85} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#6b7280" tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ stroke: '#f59e0b', strokeOpacity: 0.2 }}
                  contentStyle={{
                    background: 'rgba(3, 3, 3, 0.96)',
                    border: '1px solid rgba(245, 158, 11, 0.28)',
                    borderRadius: 12,
                  }}
                  formatter={(value) => {
                    if (typeof value === 'number') return currency.format(value)
                    return ''
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fill="url(#rev)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="glass rounded-2xl border border-white/5 p-4">
          <h2 className="mb-4 font-display text-lg font-semibold">Popular Menu Items</h2>
          <ul className="space-y-3">
            {menuItems.slice(0, 5).map((item) => (
              <li key={item.id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 p-2.5">
                <img src={item.image} alt={item.name} className="h-11 w-11 rounded-lg object-cover" />
                <div>
                  <p className="text-sm font-medium text-slate-100">{item.name}</p>
                  <p className="text-xs text-slate-400">{item.popularCount} orders</p>
                </div>
              </li>
            ))}
          </ul>
        </article>

        <article className="glass rounded-2xl border border-white/5 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
            <button
              type="button"
              onClick={() => navigate('/app/orders')}
              className="text-xs text-amber-300 transition hover:text-amber-200 hover:underline"
            >
              View all
            </button>
          </div>
          <ul className="space-y-3">
            {ordersSeed.slice(0, 5).map((order) => (
              <li key={order.id} className="rounded-xl border border-white/5 bg-white/5 p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-100">#{order.id}</span>
                  <span className="text-slate-400">{order.createdAt}</span>
                </div>
                <p className="mt-1 text-slate-400">Table {order.tableNumber}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-slate-200">{currency.format(order.amount)}</span>
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-200 capitalize">
                    {order.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className="glass rounded-2xl border border-white/5 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Table Overview</h2>
            <button
              type="button"
              onClick={() => navigate('/app/tables')}
              className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-xs text-amber-200 transition hover:bg-amber-500/20 hover:scale-[1.03]"
            >
              View Floor Plan
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm">Occupied: {tablesSeed.filter((t) => t.status === 'occupied').length}</div>
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm">Reserved: {tablesSeed.filter((t) => t.status === 'reserved').length}</div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm">Available: {tablesSeed.filter((t) => t.status === 'available').length}</div>
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3 text-sm">Cleaning: {tablesSeed.filter((t) => t.status === 'cleaning').length}</div>
          </div>
        </article>

        <article className="glass rounded-2xl border border-white/5 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">AI Assistant Insight</h2>
            <button
              type="button"
              onClick={() => navigate('/app/orders')}
              className="text-xs text-amber-300 transition hover:text-amber-200 hover:underline"
            >
              View all
            </button>
          </div>
          <p className="text-sm text-slate-300">
            Sales are 12.5% higher than yesterday. Friday had the strongest steak and peri peri conversion. Consider increasing prep stock by 18% between 7:00 PM and 9:00 PM.
          </p>
          <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-100">
            Suggested action: Move one additional kitchen staff member to grill station after 6:30 PM.
          </p>
        </article>
      </section>
    </div>
  )
}
