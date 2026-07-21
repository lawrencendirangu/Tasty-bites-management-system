import { useMemo, useState } from 'react'
import { reservationsSeed, tablesSeed } from '../data/mockData'
import type { FloorTable, Reservation } from '../types'

type TableStatus = FloorTable['status']

const statusOrder: TableStatus[] = ['available', 'occupied', 'reserved', 'cleaning']

function cycleStatus(status: TableStatus): TableStatus {
  const currentIndex = statusOrder.indexOf(status)
  const next = currentIndex === statusOrder.length - 1 ? 0 : currentIndex + 1
  return statusOrder[next]
}

function statusStyle(status: TableStatus): string {
  switch (status) {
    case 'available':
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
    case 'occupied':
      return 'border-red-500/40 bg-red-500/10 text-red-200'
    case 'reserved':
      return 'border-amber-500/40 bg-amber-500/10 text-amber-200'
    default:
      return 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200'
  }
}

export function TablesPage() {
  const [tables, setTables] = useState(tablesSeed)
  const [unassignedReservations, setUnassignedReservations] = useState(
    reservationsSeed.filter((reservation) => !reservation.tableAssignment && reservation.status !== 'cancelled'),
  )

  const summary = useMemo(
    () => ({
      available: tables.filter((table) => table.status === 'available').length,
      occupied: tables.filter((table) => table.status === 'occupied').length,
      reserved: tables.filter((table) => table.status === 'reserved').length,
      cleaning: tables.filter((table) => table.status === 'cleaning').length,
    }),
    [tables],
  )

  function assignReservationToTable(tableNumber: string, reservation: Reservation) {
    setTables((current) =>
      current.map((table) =>
        table.number === tableNumber
          ? {
              ...table,
              status: 'reserved',
              reservationId: reservation.id,
            }
          : table,
      ),
    )
    setUnassignedReservations((current) => current.filter((item) => item.id !== reservation.id))
  }

  function onDropReservation(event: React.DragEvent<HTMLButtonElement>, tableNumber: string) {
    event.preventDefault()
    const reservationId = event.dataTransfer.getData('reservationId')
    const reservation = unassignedReservations.find((item) => item.id === reservationId)
    if (!reservation) return
    assignReservationToTable(tableNumber, reservation)
  }

  function onDragReservation(event: React.DragEvent<HTMLDivElement>, reservation: Reservation) {
    event.dataTransfer.setData('reservationId', reservation.id)
  }

  return (
    <div className="space-y-4">
      <section className="glass rounded-2xl border border-sky-500/15 p-4">
        <h2 className="font-display text-xl font-semibold text-slate-100">Floor Management</h2>
        <p className="mt-1 text-sm text-slate-400">
          Tap any table to cycle status. Drag unassigned reservations into a table to reserve instantly.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm">Available: {summary.available}</div>
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm">Occupied: {summary.occupied}</div>
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm">Reserved: {summary.reserved}</div>
          <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3 text-sm">Cleaning: {summary.cleaning}</div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_2fr]">
        <article className="glass rounded-2xl border border-sky-500/15 p-4">
          <h3 className="font-display text-lg font-semibold text-slate-100">Unassigned Reservations</h3>
          <div className="mt-3 space-y-2">
            {unassignedReservations.length === 0 ? (
              <p className="text-sm text-slate-400">No unassigned reservations.</p>
            ) : (
              unassignedReservations.map((reservation) => (
                <div
                  key={reservation.id}
                  draggable
                  onDragStart={(event) => onDragReservation(event, reservation)}
                  className="cursor-grab rounded-xl border border-sky-500/20 bg-sky-500/10 p-3 text-sm active:cursor-grabbing"
                >
                  <p className="font-medium text-slate-100">{reservation.customerName}</p>
                  <p className="text-slate-300">
                    {reservation.time} • {reservation.guests} guests
                  </p>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="glass rounded-2xl border border-sky-500/15 p-4">
          <h3 className="font-display text-lg font-semibold text-slate-100">Table Grid</h3>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {tables.map((table) => (
              <button
                key={table.id}
                type="button"
                onClick={() =>
                  setTables((current) =>
                    current.map((item) =>
                      item.id === table.id ? { ...item, status: cycleStatus(item.status) } : item,
                    ),
                  )
                }
                onDrop={(event) => onDropReservation(event, table.number)}
                onDragOver={(event) => event.preventDefault()}
                className={`rounded-xl border p-3 text-left transition hover:brightness-110 ${statusStyle(table.status)}`}
              >
                <p className="font-semibold">{table.number}</p>
                <p className="text-xs opacity-90">{table.seats} seats</p>
                <p className="mt-1 text-xs capitalize">{table.status}</p>
              </button>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}
