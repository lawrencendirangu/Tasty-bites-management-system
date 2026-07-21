import { isSupabaseConfigured, supabase } from './supabase'
import type { MenuItem } from '../types'

export type MenuItemInput = {
  name: string
  category: string
  price: number
  available?: boolean
  soldOut?: boolean
  imageUrl: string
  description?: string
  popularCount?: number
}

type MenuItemRecord = {
  id: string
  name: string
  category: string
  price: number
  available: boolean
  sold_out: boolean
  image_url: string
  description: string | null
  popular_count: number
  created_at: string
  updated_at: string
}

function mapRecordToMenuItem(record: MenuItemRecord): MenuItem {
  return {
    id: record.id,
    name: record.name,
    category: record.category,
    price: Number(record.price),
    available: record.available,
    soldOut: record.sold_out,
    image: record.image_url,
    description: record.description ?? '',
    popularCount: record.popular_count,
  }
}

export async function listMenuItems() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase.from('menu_items').select('*').order('updated_at', { ascending: false })
  if (error) return { ok: false, message: error.message }
  return { ok: true, data: (data ?? []).map((record) => mapRecordToMenuItem(record as MenuItemRecord)) }
}

export async function createMenuItem(input: MenuItemInput) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('menu_items')
    .insert({
      name: input.name,
      category: input.category,
      price: input.price,
      available: input.available ?? true,
      sold_out: input.soldOut ?? false,
      image_url: input.imageUrl,
      description: input.description ?? null,
      popular_count: input.popularCount ?? 0,
    })
    .select('*')
    .single()

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: mapRecordToMenuItem(data as MenuItemRecord) }
}

export async function updateMenuItem(itemId: string, updates: Partial<MenuItemInput>) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const payload: Record<string, string | number | boolean | null> = {}
  if (updates.name !== undefined) payload.name = updates.name
  if (updates.category !== undefined) payload.category = updates.category
  if (updates.price !== undefined) payload.price = updates.price
  if (updates.available !== undefined) payload.available = updates.available
  if (updates.soldOut !== undefined) payload.sold_out = updates.soldOut
  if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl
  if (updates.description !== undefined) payload.description = updates.description ?? null
  if (updates.popularCount !== undefined) payload.popular_count = updates.popularCount

  const { data, error } = await supabase.from('menu_items').update(payload).eq('id', itemId).select('*').single()
  if (error) return { ok: false, message: error.message }
  return { ok: true, data: mapRecordToMenuItem(data as MenuItemRecord) }
}

export async function deleteMenuItem(itemId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { error } = await supabase.from('menu_items').delete().eq('id', itemId)
  if (error) return { ok: false, message: error.message }
  return { ok: true }
}
