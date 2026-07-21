import { isSupabaseConfigured, supabase } from './supabase'

export type ReportPeriod = 'daily' | 'weekly' | 'monthly'

export interface ReportSnapshot {
  id: string
  report_period: ReportPeriod
  period_start: string
  period_end: string
  total_sales: number
  orders_count: number
  reservations_count: number
  best_selling_item: string | null
  peak_hour: string | null
  notes: string | null
  created_by_email: string | null
  created_at: string
}

export interface ReportSnapshotInput {
  reportPeriod: ReportPeriod
  periodStart: string
  periodEnd: string
  totalSales: number
  ordersCount: number
  reservationsCount: number
  bestSellingItem?: string
  peakHour?: string
  notes?: string
  createdByEmail?: string
}

type ReportRecord = {
  id: string
  report_period: ReportPeriod
  period_start: string
  period_end: string
  total_sales: number | string
  orders_count: number
  reservations_count: number
  best_selling_item: string | null
  peak_hour: string | null
  notes: string | null
  created_by_email: string | null
  created_at: string
}

function mapReportRecord(record: ReportRecord): ReportSnapshot {
  return {
    ...record,
    total_sales: Number(record.total_sales),
  }
}

export async function listReportSnapshots() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('report_snapshots')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: (data ?? []).map((record) => mapReportRecord(record as ReportRecord)) }
}

export async function createReportSnapshot(input: ReportSnapshotInput) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('report_snapshots')
    .insert({
      report_period: input.reportPeriod,
      period_start: input.periodStart,
      period_end: input.periodEnd,
      total_sales: input.totalSales,
      orders_count: input.ordersCount,
      reservations_count: input.reservationsCount,
      best_selling_item: input.bestSellingItem ?? null,
      peak_hour: input.peakHour ?? null,
      notes: input.notes ?? null,
      created_by_email: input.createdByEmail ?? null,
    })
    .select('*')
    .single()

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: mapReportRecord(data as ReportRecord) }
}

export async function deleteReportSnapshot(reportId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { error } = await supabase.from('report_snapshots').delete().eq('id', reportId)
  if (error) return { ok: false, message: error.message }
  return { ok: true }
}
