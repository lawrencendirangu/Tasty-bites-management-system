import { isSupabaseConfigured, supabase } from './supabase'

export interface AIAssistantLog {
  id: string
  question: string
  answer: string
  context_summary: string | null
  created_by_email: string | null
  created_at: string
}

export interface AIAssistantLogInput {
  question: string
  answer: string
  contextSummary?: string
  createdByEmail?: string
}

export async function listAIAssistantLogs() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('ai_assistant_logs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: (data ?? []) as AIAssistantLog[] }
}

export async function createAIAssistantLog(input: AIAssistantLogInput) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { data, error } = await supabase
    .from('ai_assistant_logs')
    .insert({
      question: input.question,
      answer: input.answer,
      context_summary: input.contextSummary ?? null,
      created_by_email: input.createdByEmail ?? null,
    })
    .select('*')
    .single()

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: data as AIAssistantLog }
}

export async function deleteAIAssistantLog(logId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Supabase is not configured.' }
  }

  const { error } = await supabase.from('ai_assistant_logs').delete().eq('id', logId)
  if (error) return { ok: false, message: error.message }
  return { ok: true }
}
