import { isSupabaseConfigured, supabase } from './supabase'

export type InventoryItemStatus = 'active' | 'low_stock' | 'out_of_stock' | 'inactive'

export interface InventoryItem {
  id: string
  item_name: string
  sku: string | null
  category: string | null
  quantity: number
  unit: string
  supplier: string | null
  cost_per_unit: number
  low_stock_threshold: number
  status: InventoryItemStatus
  last_restocked_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface InventoryItemInput {
  itemName: string
  sku?: string
  category?: string
  quantity: number
  unit?: string
  supplier?: string
  costPerUnit: number
  lowStockThreshold: number
  status?: InventoryItemStatus
  lastRestockedAt?: string
  notes?: string
}

export async function listInventoryItems() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('inventory_items')
    .select('*')
    .order('updated_at', { ascending: false })

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: data as InventoryItem[] }
}

export async function createInventoryItem(input: InventoryItemInput) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('inventory_items')
    .insert({
      item_name: input.itemName,
      sku: input.sku ?? null,
      category: input.category ?? null,
      quantity: input.quantity,
      unit: input.unit ?? 'pcs',
      supplier: input.supplier ?? null,
      cost_per_unit: input.costPerUnit,
      low_stock_threshold: input.lowStockThreshold,
      status: input.status ?? 'active',
      last_restocked_at: input.lastRestockedAt ?? null,
      notes: input.notes ?? null,
    })
    .select('*')
    .single()

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: data as InventoryItem }
}

export async function updateInventoryItem(itemId: string, updates: Partial<InventoryItemInput>) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const payload: Record<string, string | number | null> = {}
  if (updates.itemName !== undefined) payload.item_name = updates.itemName
  if (updates.sku !== undefined) payload.sku = updates.sku ?? null
  if (updates.category !== undefined) payload.category = updates.category ?? null
  if (updates.quantity !== undefined) payload.quantity = updates.quantity
  if (updates.unit !== undefined) payload.unit = updates.unit ?? 'pcs'
  if (updates.supplier !== undefined) payload.supplier = updates.supplier ?? null
  if (updates.costPerUnit !== undefined) payload.cost_per_unit = updates.costPerUnit
  if (updates.lowStockThreshold !== undefined) payload.low_stock_threshold = updates.lowStockThreshold
  if (updates.status !== undefined) payload.status = updates.status
  if (updates.lastRestockedAt !== undefined) payload.last_restocked_at = updates.lastRestockedAt ?? null
  if (updates.notes !== undefined) payload.notes = updates.notes ?? null

  const { data, error } = await supabase.from('inventory_items').update(payload).eq('id', itemId).select('*').single()
  if (error) return { ok: false, message: error.message }
  return { ok: true, data: data as InventoryItem }
}

export async function deleteInventoryItem(itemId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { error } = await supabase.from('inventory_items').delete().eq('id', itemId)
  if (error) return { ok: false, message: error.message }
  return { ok: true }
}
