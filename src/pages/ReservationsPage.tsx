import { useMemo, useState } from 'react'
import { reservationsSeed } from '../data/mockData'
import type { Reservation } from '../types'
import { useAuth } from '../context/AuthContext'
import { createReservation, updateReservationTableAssignment } from '../lib/reservations'

const tableOptions = Array.from({ length: 20 }, (_, index) => String(index + 1).padStart(2, '0'))

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export function ReservationsPage() {
  const { user } = useAuth()
  const [reservations, setReservations] = useState(reservationsSeed)
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    date: '2026-07-20',
    time: '19:00',
    guests: 2,
    tableAssignment: '',
    notes: '',
  })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [tableDraft, setTableDraft] = useState<Record<string, string>>({})

  const sortedReservations = useMemo(
    () => [...reservations].sort((a, b) => a.time.localeCompare(b.time)),
    [reservations],
  )

  async function handleCreateReservation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setBusy(true)
    setMessage('')

    const createdByEmail = user?.email ?? 'admin@tastybites.com'
    const createdByName = user?.name ?? 'Administrator'

    const result = await createReservation({
      customerName: form.customerName,
      phone: form.phone,
      reservationDate: form.date,
      reservationTime: form.time,
      guests: form.guests,
      tableAssignment: form.tableAssignment || undefined,
      notes: form.notes || undefined,
      createdByEmail,
      createdByName,
    })

    const newReservation: Reservation = {
      id: crypto.randomUUID(),
      customerName: form.customerName,
      phone: form.phone,
      date: form.date,
      time: form.time,
      guests: form.guests,
      tableAssignment: form.tableAssignment || undefined,
      notes: form.notes || undefined,
      status: 'pending',
    }

    if (!result.ok) {
      setReservations((current) => [...current, newReservation])
      const schemaHint = result.message?.includes('schema cache')
        ? ' Apply supabase/002_reservations.sql in your Supabase project, then refresh.'
        : ''
      setMessage(`${result.message ?? 'Saved locally for now.'}${schemaHint} The record will still show in the demo list.`)
    } else {
      setReservations((current) => [...current, newReservation])
      setMessage(`Reservation saved using ${createdByEmail}.`)
    }

    setForm((current) => ({
      ...current,
      customerName: '',
      phone: '',
      notes: '',
      tableAssignment: '',
    }))
    setBusy(false)
  }

  function cancelReservation(reservationId: string) {
    setReservations((current) =>
      current.map((reservation) =>
        reservation.id === reservationId ? { ...reservation, status: 'cancelled' } : reservation,
      ),
    )
  }

  async function handleUpdateTableAssignment(reservation: Reservation) {
    const nextTable = tableDraft[reservation.id] ?? reservation.tableAssignment ?? ''

    setBusy(true)
    setMessage('')

    if (isUuid(reservation.id)) {
      const result = await updateReservationTableAssignment(reservation.id, nextTable || undefined)
      if (!result.ok) {
        const schemaHint = result.message?.includes('schema cache')
          ? ' Apply supabase/002_reservations.sql in your Supabase project, then refresh.'
          : ''
        setMessage(`${result.message ?? 'Could not update Supabase.'}${schemaHint} Updated locally in the meantime.`)
      } else {
        setMessage('Table assignment updated.')
      }
    } else {
      setMessage('Table assignment updated locally for demo reservation.')
    }

    setReservations((current) =>
      current.map((currentReservation) =>
        currentReservation.id === reservation.id
          ? {
              ...currentReservation,
              tableAssignment: nextTable || undefined,
            }
          : currentReservation,
      ),
    )

    setBusy(false)
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_1.4fr]">
      <section className="glass rounded-2xl border border-sky-500/15 p-4">
        <h2 className="font-display text-xl font-semibold text-slate-100">Create Reservation</h2>
        <form onSubmit={handleCreateReservation} className="mt-4 space-y-3 text-sm">
          <input
            required
            value={form.customerName}
            onChange={(event) => setForm((prev) => ({ ...prev, customerName: event.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            placeholder="Customer name"
          />
          <input
            required
            value={form.phone}
            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            placeholder="Phone number"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={form.date}
              onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            />
            <input
              type="time"
              value={form.time}
              onChange={(event) => setForm((prev) => ({ ...prev, time: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              value={form.guests}
              onChange={(event) => setForm((prev) => ({ ...prev, guests: Number(event.target.value) }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Guests"
            />
            <input
              value={form.tableAssignment}
              onChange={(event) => setForm((prev) => ({ ...prev, tableAssignment: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Table assignment"
            />
          </div>
          <textarea
            value={form.notes}
            onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
            rows={3}
            placeholder="Notes"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 py-2 font-medium text-white disabled:opacity-60"
          >
            {busy ? 'Saving...' : 'Create Reservation'}
          </button>
        </form>

        {message ? (
          <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
            {message}
          </p>
        ) : null}
      </section>

      <section className="glass rounded-2xl border border-sky-500/15 p-4">
        <h2 className="font-display text-xl font-semibold text-slate-100">Today's Reservations</h2>
        <div className="mt-4 space-y-2">
          {sortedReservations.map((reservation) => (
            <article key={reservation.id} className="rounded-xl border border-white/5 bg-white/5 p-3 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium text-slate-100">{reservation.time} - {reservation.customerName}</p>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-xs capitalize text-sky-200">
                  {reservation.status}
                </span>
              </div>
              <p className="mt-1 text-slate-400">
                {reservation.guests} guests • Table {reservation.tableAssignment ?? 'Not assigned'}
              </p>
              <p className="text-slate-500">{reservation.phone}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <select
                  value={tableDraft[reservation.id] ?? reservation.tableAssignment ?? ''}
                  onChange={(event) =>
                    setTableDraft((current) => ({
                      ...current,
                      [reservation.id]: event.target.value,
                    }))
                  }
                  className="rounded-lg border border-slate-700 bg-slate-900/60 px-2 py-1 text-xs text-slate-200"
                >
                  <option value="">Not assigned</option>
                  {tableOptions.map((tableOption) => (
                    <option key={tableOption} value={tableOption}>
                      Table {tableOption}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleUpdateTableAssignment(reservation)}
                  className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-xs text-sky-200 disabled:opacity-60"
                >
                  Update Table
                </button>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => cancelReservation(reservation.id)}
                  className="rounded-lg border border-red-500/25 bg-red-500/10 px-2 py-1 text-xs text-red-200"
                >
                  Cancel
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
