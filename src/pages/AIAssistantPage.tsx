import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, Send, Sparkles, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  createAIAssistantLog,
  deleteAIAssistantLog,
  listAIAssistantLogs,
  type AIAssistantLog,
} from '../lib/aiAssistant'

function draftAnswer(question: string) {
  const q = question.toLowerCase()

  if (q.includes('sales')) {
    return 'Sales trend is stable. Focus on combo bundles during 7:00 PM to 9:00 PM and upsell beverages to improve average ticket size.'
  }

  if (q.includes('inventory') || q.includes('stock')) {
    return 'Inventory recommendation: reorder critical proteins and dairy first, then set an inventory threshold alert for fast-moving items.'
  }

  if (q.includes('staff') || q.includes('team')) {
    return 'Staff recommendation: add one extra floor staff member during peak dinner hours and rotate breaks after 8:30 PM.'
  }

  if (q.includes('reservation')) {
    return 'Reservation recommendation: confirm high-party bookings 2 hours before arrival and pre-assign tables to reduce wait time.'
  }

  return 'Operational insight: monitor order prep time, table turnover, and cancellation reasons to identify your highest-impact process improvements.'
}

const demoLogs: AIAssistantLog[] = [
  {
    id: 'ai-1',
    question: 'Why did tonight sales dip compared to yesterday?',
    answer: 'Possible causes are lower reservation conversion and fewer high-value combos. Consider promoting combo meals during evening peak hours.',
    context_summary: 'Compared dinner service trend for two days.',
    created_by_email: 'admin@tastybites.com',
    created_at: new Date().toISOString(),
  },
]

export function AIAssistantPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<AIAssistantLog[]>(demoLogs)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [question, setQuestion] = useState('')
  const [contextSummary, setContextSummary] = useState('')

  async function loadLogs() {
    setBusy(true)
    setMessage('')
    const result = await listAIAssistantLogs()
    if (result.ok && result.data) {
      setLogs(result.data)
      setMessage('Loaded AI assistant logs from Supabase.')
    } else {
      setLogs(demoLogs)
      setMessage(result.message ?? 'Using demo AI log data.')
    }
    setBusy(false)
  }

  useEffect(() => {
    void loadLogs()
  }, [])

  const questionsCount = useMemo(() => logs.length, [logs])

  async function handleAsk(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!question.trim()) return

    setBusy(true)
    setMessage('')

    const createdByEmail = user?.email ?? 'admin@tastybites.com'
    const answer = draftAnswer(question)

    const result = await createAIAssistantLog({
      question: question.trim(),
      answer,
      contextSummary: contextSummary.trim() || undefined,
      createdByEmail,
    })

    if (result.ok && result.data) {
      setLogs((current) => [result.data, ...current])
      setMessage(`Response generated and saved by ${createdByEmail}.`)
    } else {
      const fallbackLog: AIAssistantLog = {
        id: crypto.randomUUID(),
        question: question.trim(),
        answer,
        context_summary: contextSummary.trim() || null,
        created_by_email: createdByEmail,
        created_at: new Date().toISOString(),
      }
      setLogs((current) => [fallbackLog, ...current])
      setMessage(result.message ?? 'Response generated locally for demo mode.')
    }

    setQuestion('')
    setContextSummary('')
    setBusy(false)
  }

  async function handleDelete(logId: string) {
    setBusy(true)
    setMessage('')
    const result = await deleteAIAssistantLog(logId)
    setLogs((current) => current.filter((log) => log.id !== logId))
    setMessage(result.ok ? 'Log removed.' : (result.message ?? 'Removed locally in demo mode.'))
    setBusy(false)
  }

  return (
    <div className="space-y-4">
      <section className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/15 p-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-100">AI Assistant</h2>
          <p className="text-sm text-slate-400">Ask operational questions and store response history in Supabase.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadLogs()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
        <form onSubmit={handleAsk} className="glass rounded-2xl border border-sky-500/15 p-4">
          <h3 className="font-display text-lg font-semibold text-slate-100">Ask Assistant</h3>
          <div className="mt-4 grid gap-3 text-sm">
            <textarea
              required
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              className="min-h-24 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              rows={4}
              placeholder="Example: Why were weekend sales lower than expected?"
            />
            <textarea
              value={contextSummary}
              onChange={(event) => setContextSummary(event.target.value)}
              className="min-h-20 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2"
              rows={3}
              placeholder="Optional context summary"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-3 py-2 font-medium text-white disabled:opacity-60"
            >
              <Send size={14} />
              Generate Insight
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-white/5 bg-white/5 p-3 text-sm text-slate-200">
              Questions: {questionsCount}
            </div>
            <div className="rounded-2xl border border-violet-500/15 bg-violet-500/10 p-3 text-sm text-violet-100">
              Latest mode: Rule-based insight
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

          <section className="space-y-3">
            {logs.map((log) => (
              <article key={log.id} className="glass rounded-2xl border border-white/5 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-slate-100">
                    <Sparkles size={14} />
                    <p className="font-medium">{log.question}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(log.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-2 py-1 text-xs text-red-200"
                  >
                    <Trash2 size={12} />
                    Delete
                  </button>
                </div>
                <p className="mt-2 text-sm text-slate-300">{log.answer}</p>
                <p className="mt-2 text-xs text-slate-400">Context: {log.context_summary ?? 'N/A'}</p>
                <p className="text-xs text-slate-500">
                  By {log.created_by_email ?? 'Unknown'} • {new Date(log.created_at).toLocaleString()}
                </p>
              </article>
            ))}
          </section>
        </div>
      </section>
    </div>
  )
}
