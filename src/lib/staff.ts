import { isSupabaseConfigured, supabase } from './supabase'

export type StaffMemberStatus = 'active' | 'off_duty' | 'on_leave' | 'inactive'

export interface StaffMember {
  id: string
  full_name: string
  position: string
  email: string | null
  phone: string | null
  shift: string | null
  status: StaffMemberStatus
  avatar_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface StaffMemberInput {
  fullName: string
  position: string
  email?: string
  phone?: string
  shift?: string
  status?: StaffMemberStatus
  avatarUrl?: string
  notes?: string
}

export async function listStaffMembers() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase.from('staff_members').select('*').order('updated_at', { ascending: false })
  if (error) return { ok: false, message: error.message }
  return { ok: true, data: data as StaffMember[] }
}

export async function createStaffMember(input: StaffMemberInput) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('staff_members')
    .insert({
      full_name: input.fullName,
      position: input.position,
      email: input.email ?? null,
      phone: input.phone ?? null,
      shift: input.shift ?? null,
      status: input.status ?? 'active',
      avatar_url: input.avatarUrl ?? null,
      notes: input.notes ?? null,
    })
    .select('*')
    .single()

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: data as StaffMember }
}

export async function updateStaffMember(memberId: string, updates: Partial<StaffMemberInput>) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const payload: Record<string, string | null> = {}
  if (updates.fullName !== undefined) payload.full_name = updates.fullName
  if (updates.position !== undefined) payload.position = updates.position
  if (updates.email !== undefined) payload.email = updates.email ?? null
  if (updates.phone !== undefined) payload.phone = updates.phone ?? null
  if (updates.shift !== undefined) payload.shift = updates.shift ?? null
  if (updates.status !== undefined) payload.status = updates.status
  if (updates.avatarUrl !== undefined) payload.avatar_url = updates.avatarUrl ?? null
  if (updates.notes !== undefined) payload.notes = updates.notes ?? null

  const { data, error } = await supabase.from('staff_members').update(payload).eq('id', memberId).select('*').single()
  if (error) return { ok: false, message: error.message }
  return { ok: true, data: data as StaffMember }
}

export async function deleteStaffMember(memberId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { error } = await supabase.from('staff_members').delete().eq('id', memberId)
  if (error) return { ok: false, message: error.message }
  return { ok: true }
}
