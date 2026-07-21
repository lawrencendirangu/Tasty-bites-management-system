import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  createStaffMember,
  deleteStaffMember,
  listStaffMembers,
  updateStaffMember,
  type StaffMember,
} from '../lib/staff'

const demoStaff: StaffMember[] = [
  {
    id: 'staff-1',
    full_name: 'Amina Noor',
    position: 'Manager',
    email: 'amina@tastybites.com',
    phone: '+254700111222',
    shift: 'Morning',
    status: 'active',
    avatar_url: null,
    notes: 'Oversees front-of-house operations',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'staff-2',
    full_name: 'Brian Otieno',
    position: 'Chef',
    email: 'brian@tastybites.com',
    phone: '+254700333444',
    shift: 'Evening',
    status: 'off_duty',
    avatar_url: null,
    notes: 'Handles grill station',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'staff-3',
    full_name: 'Grace Wanjiku',
    position: 'Waiter',
    email: 'grace@tastybites.com',
    phone: '+254700555666',
    shift: 'Split',
    status: 'on_leave',
    avatar_url: null,
    notes: 'Guest service and reservations support',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

const statusLabel: Record<StaffMember['status'], string> = {
  active: 'Active',
  off_duty: 'Off Duty',
  on_leave: 'On Leave',
  inactive: 'Inactive',
}

export function StaffPage() {
  const { user } = useAuth()
  const [members, setMembers] = useState<StaffMember[]>(demoStaff)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    fullName: '',
    position: '',
    email: '',
    phone: '',
    shift: '',
    status: 'active' as StaffMember['status'],
    avatarUrl: '',
    notes: '',
  })

  async function loadMembers() {
    setBusy(true)
    setMessage('')
    const result = await listStaffMembers()
    if (result.ok && result.data) {
      setMembers(result.data)
      setMessage('Loaded staff members from Supabase.')
    } else {
      setMembers(demoStaff)
      setMessage(result.message ?? 'Using demo staff data.')
    }
    setBusy(false)
  }

  useEffect(() => {
    void loadMembers()
  }, [])

  const activeCount = useMemo(() => members.filter((member) => member.status === 'active').length, [members])

  async function handleAddMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')

    const createdByEmail = user?.email ?? 'admin@tastybites.com'
    const result = await createStaffMember({
      fullName: form.fullName,
      position: form.position,
      email: form.email || undefined,
      phone: form.phone || undefined,
      shift: form.shift || undefined,
      status: form.status,
      avatarUrl: form.avatarUrl || undefined,
      notes: form.notes ? `${form.notes} | Added by ${createdByEmail}` : `Added by ${createdByEmail}`,
    })

    if (result.ok && result.data) {
      setMembers((current) => [result.data, ...current])
      setMessage(`Saved to Supabase by ${createdByEmail}.`)
    } else {
      const fallbackMember: StaffMember = {
        id: crypto.randomUUID(),
        full_name: form.fullName,
        position: form.position,
        email: form.email || null,
        phone: form.phone || null,
        shift: form.shift || null,
        status: form.status,
        avatar_url: form.avatarUrl || null,
        notes: form.notes ? `${form.notes} | Added locally by ${createdByEmail}` : `Added locally by ${createdByEmail}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      setMembers((current) => [fallbackMember, ...current])
      setMessage(result.message ?? 'Saved locally for demo mode.')
    }

    setForm({
      fullName: '',
      position: '',
      email: '',
      phone: '',
      shift: '',
      status: 'active',
      avatarUrl: '',
      notes: '',
    })
    setBusy(false)
  }

  async function toggleStatus(member: StaffMember) {
    setBusy(true)
    setMessage('')
    const nextStatus: StaffMember['status'] = member.status === 'active' ? 'off_duty' : 'active'
    const result = await updateStaffMember(member.id, { status: nextStatus })

    if (result.ok && result.data) {
      setMembers((current) => current.map((currentMember) => (currentMember.id === member.id ? result.data : currentMember)))
      setMessage(`${member.full_name} updated in Supabase.`)
    } else {
      setMembers((current) =>
        current.map((currentMember) =>
          currentMember.id === member.id ? { ...currentMember, status: nextStatus } : currentMember,
        ),
      )
      setMessage(result.message ?? 'Updated locally in demo mode.')
    }
    setBusy(false)
  }

  async function handleDeleteMember(memberId: string) {
    setBusy(true)
    setMessage('')
    const result = await deleteStaffMember(memberId)
    if (result.ok) {
      setMembers((current) => current.filter((member) => member.id !== memberId))
      setMessage('Staff member removed.')
    } else {
      setMembers((current) => current.filter((member) => member.id !== memberId))
      setMessage(result.message ?? 'Removed locally in demo mode.')
    }
    setBusy(false)
  }

  return (
    <div className="space-y-4">
      <section className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/15 p-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-100">Staff Management</h2>
          <p className="text-sm text-slate-400">Track employees, shifts, and availability from Supabase.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadMembers()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
        <form onSubmit={handleAddMember} className="glass rounded-2xl border border-sky-500/15 p-4">
          <h3 className="font-display text-lg font-semibold text-slate-100">Add Staff Member</h3>
          <div className="mt-4 grid gap-3 text-sm">
            <p className="text-xs text-slate-400">Full name</p>
            <input
              required
              value={form.fullName}
              onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Full name"
            />
            <p className="text-xs text-slate-400">Position</p>
            <input
              required
              value={form.position}
              onChange={(event) => setForm((prev) => ({ ...prev, position: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Position"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Email"
              />
              <input
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Phone"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <p>Email</p>
              <p>Phone</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={form.shift}
                onChange={(event) => setForm((prev) => ({ ...prev, shift: event.target.value }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
                placeholder="Shift"
              />
              <select
                value={form.status}
                onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value as StaffMember['status'] }))}
                className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              >
                <option value="active">Active</option>
                <option value="off_duty">Off Duty</option>
                <option value="on_leave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <p>Shift</p>
              <p>Status</p>
            </div>
            <p className="text-xs text-slate-400">Avatar URL</p>
            <input
              value={form.avatarUrl}
              onChange={(event) => setForm((prev) => ({ ...prev, avatarUrl: event.target.value }))}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              placeholder="Avatar URL"
            />
            <p className="text-xs text-slate-400">Notes</p>
            <textarea
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="min-h-28 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              rows={4}
              placeholder="Notes"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 py-2 font-medium text-white disabled:opacity-60"
            >
              <Plus size={14} />
              Save Staff Member
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/5 bg-white/5 p-3 text-sm text-slate-200">
              Total staff: {members.length}
            </div>
            <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/10 p-3 text-sm text-emerald-100">
              Active: {activeCount}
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
            {members.map((member) => (
              <article key={member.id} className="glass rounded-2xl border border-sky-500/15 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-100">{member.full_name}</p>
                    <p className="text-xs text-slate-400">{member.position}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      member.status === 'active'
                        ? 'bg-emerald-500/20 text-emerald-200'
                        : member.status === 'off_duty'
                          ? 'bg-amber-500/20 text-amber-200'
                          : member.status === 'on_leave'
                            ? 'bg-sky-500/20 text-sky-200'
                            : 'bg-red-500/20 text-red-200'
                    }`}
                  >
                    {statusLabel[member.status]}
                  </span>
                </div>
                <div className="mt-3 space-y-1 text-sm text-slate-300">
                  <p>Email: {member.email ?? 'N/A'}</p>
                  <p>Phone: {member.phone ?? 'N/A'}</p>
                  <p>Shift: {member.shift ?? 'N/A'}</p>
                  <p className="text-slate-400">{member.notes ?? 'No notes'}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleStatus(member)}
                    className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-200 hover:border-sky-500/30"
                  >
                    Toggle Status
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteMember(member.id)}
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
