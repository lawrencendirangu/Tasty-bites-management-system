import { isSupabaseConfigured, supabase } from './supabase'

export type ReservationInput = {
  customerName: string
  phone: string
  reservationDate: string
  reservationTime: string
  guests: number
  tableAssignment?: string
  notes?: string
  createdByEmail: string
  createdByName?: string
}

export async function createReservation(input: ReservationInput) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('reservations')
    .insert({
      customer_name: input.customerName,
      phone: input.phone,
      reservation_date: input.reservationDate,
      reservation_time: input.reservationTime,
      guests: input.guests,
      table_assignment: input.tableAssignment ?? null,
      notes: input.notes ?? null,
      status: 'pending',
      created_by_email: input.createdByEmail,
      created_by_name: input.createdByName ?? null,
    })
    .select('*')
    .single()

  if (error) {
    return { ok: false, message: error.message }
  }

  return { ok: true, data }
}

export async function updateReservationTableAssignment(reservationId: string, tableAssignment?: string) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('reservations')
    .update({ table_assignment: tableAssignment ?? null })
    .eq('id', reservationId)
    .select('*')
    .single()

  if (error) {
    return { ok: false, message: error.message }
  }

  return { ok: true, data }
}
